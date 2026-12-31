import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TokenService } from '../token/services/token.service';
import { Observable } from 'rxjs';
import Swal from 'sweetalert2';
import jsPDF from 'jspdf';
import { environment } from '../../environment/environment';

interface InvoiceData {
  invoiceNumber: string;
  orderApp: string;
  ordType?: string;
  deliveryMethod: string;
  invoiceDate: string;
  scheduledDate: string;
  paymentMethod: string;
  status?: string;
  grandTotal: string;
  isPaid?: number | null;
  isCoupon?: number | null;
  couponType?: string | null;
  hasFreeDeliveryCoupon?: boolean;
  creditPaid?: string | number | null;
  moneyPaid?: string | number | null;
  familyPackItems: any[];
  additionalItems: any[];
  buildingType: string;
  deliveryCharge?: {
    id: number;
    companycenterId: number | null;
    city: string;
    charge: string;
  } | null;
  billingInfo: {
    title: string;
    fullName: string;
    houseNo: string;
    street: string;
    city: string;
    phonecode1: string;
    phone1: string;
    userEmail: string;
    buildingNo?: string;
    buildingName?: string;
    unitNo?: string;
    floorNo?: string;
    couponValue: string;
  };
  pickupInfo?: {
    centerName: string;
    address: {
      city: string;
      district: string;
      province: string;
      country: string;
    };
  };
  familyPackTotal: string;
  additionalItemsTotal: string;
  deliveryFee: string;
  discount: string;
}

@Injectable({
  providedIn: 'root',
})
export class PostinvoiceService {
  private apiUrl = `${environment.API_URL}`;
  private token = this.tokenService.getToken();

  constructor(
    private http: HttpClient,
    private tokenService: TokenService,
  ) { }

  getPostInvoiceDetails(processOrderId: number): Observable<any> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${this.token}`,
    });

    return this.http.get(
      `${this.apiUrl}market-place/postinvoice/${processOrderId}`,
      { headers },
    );
  }

  async generateAndDownloadInvoice(
    processOrderId: number,
    tableInvoiceNo: string,
    orderStatus?: string,
  ): Promise<void> {
    try {
      const response =
        await this.getPostInvoiceDetails(processOrderId).toPromise();
      if (!response.success) {
        throw new Error(response.error || 'Failed to fetch invoice details');
      }

      // Extract data from the API response with proper mapping
      const invoiceDetails = response.data?.invoice || {};
      const billingDetails = response.data?.billing || {};
      const familyPacks = response.data?.items?.familyPacks || [];
      const additionalItems = response.data?.items?.additionalItems || [];
      const pickupCenter = response.data?.pickupCenter || null;
      const deliveryCharge = response.data?.invoice?.deliveryFee || '0.00';

      const apiInvoiceNo = invoiceDetails.invoiceNumber;
      const finalInvoiceNo = tableInvoiceNo || apiInvoiceNo || 'N/A';
      if (!finalInvoiceNo || finalInvoiceNo === 'N/A') {
        console.error('No valid invoice number found');
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Could not determine invoice number',
          confirmButtonColor: '#3085d6',
        });
        return;
      }

      const hasFreeDeliveryCoupon =
        Number(invoiceDetails.isCoupon) === 1 &&
        String(invoiceDetails.couponType || '')
          .trim()
          .toLowerCase()
          .includes('free delivery');

      // Post-invoice delivery fee and Grand Total:
      // - Delivery Fee = curDlvrCharge when it has a value, else processorders.deliveryCharge
      //   (always 0 for Pickup).
      // - Grand Total  = amount when it has a value above 0 (0 counts as not set); otherwise fullTotal, with the original
      //   delivery charge swapped for curDlvrCharge when curDlvrCharge has a value.
      const hasValue = (v: any) => v !== null && v !== undefined && String(v).trim() !== '';
      const isDeliveryMethod =
        String(invoiceDetails.deliveryMethod || '').trim().toLowerCase() === 'delivery';
      const currentDeliveryCharge = invoiceDetails.currentDeliveryCharge;
      const useCurrentCharge = isDeliveryMethod && hasValue(currentDeliveryCharge);

      let deliveryFee = '0.00';
      if (invoiceDetails.deliveryMethod !== 'Pickup') {
        deliveryFee = useCurrentCharge
          ? String(currentDeliveryCharge)
          : deliveryCharge || '0.00';
      }

      let postGrandTotal: number;
      if (hasValue(invoiceDetails.orderAmount) && Number(invoiceDetails.orderAmount) !== 0) {
        postGrandTotal = Number(invoiceDetails.orderAmount) || 0;
      } else {
        postGrandTotal = Number(invoiceDetails.fullTotal ?? invoiceDetails.grandTotal) || 0;
        if (useCurrentCharge) {
          postGrandTotal =
            postGrandTotal - (Number(invoiceDetails.deliveryFee) || 0) + (Number(currentDeliveryCharge) || 0);
        }
      }
      postGrandTotal = Math.round(postGrandTotal * 100) / 100;

      // Calculate totals
      const familyPackTotal = familyPacks.reduce(
        (sum: number, pack: any) => sum + parseFloat(pack.amount || '0'),
        0,
      );

      const additionalItemsTotal = additionalItems.reduce(
        (sum: number, item: any) => sum + parseFloat(item.amount || '0'),
        0,
      );

      // Map the data to match the InvoiceData interface
      const invoiceData: InvoiceData = {
        invoiceNumber: finalInvoiceNo,
        orderApp: invoiceDetails.orderApp || 'N/A',
        ordType: invoiceDetails.ordType || '',
        deliveryMethod: invoiceDetails.deliveryMethod || 'N/A',
        invoiceDate: invoiceDetails.invoiceDate || 'N/A',
        scheduledDate: invoiceDetails.scheduledDate || 'N/A',
        paymentMethod: invoiceDetails.paymentMethod || 'N/A',
        status:
          orderStatus ||
          invoiceDetails.status ||
          invoiceDetails.orderStatus ||
          response.data?.status ||
          '',
        grandTotal: postGrandTotal.toFixed(2),
        isPaid: invoiceDetails.isPaid,
        isCoupon: invoiceDetails.isCoupon,
        couponType: invoiceDetails.couponType,
        hasFreeDeliveryCoupon,
        creditPaid: invoiceDetails.creditPaid,
        moneyPaid: invoiceDetails.moneyPaid,
        buildingType: invoiceDetails.buildingType || 'House',
        familyPackItems: familyPacks,
        additionalItems: additionalItems,
        deliveryCharge: deliveryCharge,
        deliveryFee: deliveryFee,
        discount: invoiceDetails.orderDiscount || '0.00',
        billingInfo: {
          title: billingDetails.title || invoiceDetails.title || '',
          fullName: billingDetails.fullName || invoiceDetails.fullName || 'N/A',
          houseNo: billingDetails.houseNo || invoiceDetails.houseNo || 'N/A',
          street: billingDetails.street || invoiceDetails.streetName || 'N/A',
          city: billingDetails.city || invoiceDetails.city || 'N/A',
          phonecode1:
            billingDetails.phoneCode1 || invoiceDetails.phonecode1 || 'N/A',
          phone1: billingDetails.phone1 || invoiceDetails.phone1 || 'N/A',
          userEmail: invoiceDetails.userEmail || 'N/A',
          buildingNo: invoiceDetails.buildingNo || '',
          buildingName: invoiceDetails.buildingName || '',
          unitNo: invoiceDetails.unitNo || '',
          floorNo: invoiceDetails.floorNo || '',
          couponValue: billingDetails.couponValue || '0.00',
        },
        pickupInfo: pickupCenter
          ? {
            centerName: pickupCenter.centerName || 'N/A',
            address: {
              city: pickupCenter.city || '',
              district: pickupCenter.district || '',
              province: pickupCenter.province || '',
              country: pickupCenter.country || '',
            },
          }
          : undefined,
        familyPackTotal: familyPackTotal.toFixed(2),
        additionalItemsTotal: additionalItemsTotal.toFixed(2),
      };
      await this.generatePDF(invoiceData);
    } catch (error) {
      console.error('Error generating invoice:', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to generate invoice. Please try again.',
        confirmButtonColor: '#3085d6',
      });
      throw error;
    }
  }

  private async generatePDF(invoice: InvoiceData): Promise<void> {
    // Helper functions
    const formatNumberWithCommas = (value: string | number): string => {
      const num = parseNum(value);
      return num.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
    };

    const parseNum = (value: string | number): number => {
      if (typeof value === 'number') return value;
      if (!value) return 0;
      const cleaned = value
        .toString()
        .replace(/Rs\.?\s?/, '')
        .replace(/,/g, '');
      const num = parseFloat(cleaned);
      return isNaN(num) ? 0 : num;
    };

    const formatDate = (dateStr: string | undefined): string => {
      if (!dateStr) return 'N/A';
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return 'N/A';
      return d.toLocaleDateString('en-US', {
        timeZone: 'Asia/Colombo',
        dateStyle: 'medium',
      });
    };

    // Create PDF document
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    doc.setTextColor(0, 0, 0);

    // Set document properties
    doc.setProperties({
      title: `Invoice ${invoice.invoiceNumber || 'N/A'}`,
      subject: 'Invoice',
      author: 'Polygon Holdings',
      keywords: 'invoice, receipt',
      creator: 'Polygon Holdings',
    });

    // INVOICE TITLE AT THE VERY TOP
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(62, 32, 109);
    doc.text('INVOICE', 105, 15, { align: 'center' });

    doc.setTextColor(0, 0, 0);

    // Load and add logo
    try {
      const logoUrl = await this.getLogoUrl();
      if (logoUrl) {
        doc.addImage(logoUrl, 'PNG', 140, 20, 56, 25);
      }
    } catch (error) {
      console.warn('Could not load logo:', error);
    }

    // Company Info
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Polygon Holdings (Private) Limited', 15, 25);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.text(
      'Level 2, Building 2, No. 46/42, Nawam Mawatha, Colombo 02.',
      15,
      30,
    );
    doc.text('Contact No: +94 71 2 795 795', 15, 35);
    doc.text('Email Address: info@polygon.lk', 15, 40);

    // Bill To section
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Bill To:', 15, 55);
    doc.setFont('helvetica', 'normal');

    const billingName = `${invoice.billingInfo?.title ? `${invoice.billingInfo.title}. ` : ''
      }${invoice.billingInfo?.fullName || ''}`.trim();
    doc.text(billingName || 'N/A', 15, 60);

    let yPosition = 65;

    // Add contact information right after the name
    if (invoice.billingInfo.phonecode1 || invoice.billingInfo.phone1) {
      const phoneNumber = `${invoice.billingInfo.phonecode1 || ''} ${invoice.billingInfo.phone1 || ''
        }`.trim();
      if (phoneNumber) {
        doc.text(`Mobile: ${phoneNumber}`, 15, yPosition);
        yPosition += 5;
      }
    }

    if (invoice.billingInfo.userEmail) {
      const email = `${invoice.billingInfo.userEmail}`.trim();
      if (email) {
        doc.text(`Email: ${email}`, 15, yPosition);
        yPosition += 5;
      }
    }

    // Right side details - fixed anchor
    const rightYStart = 55;

    // Capture where the address section would start (title line).
    // Payment Method aligns to this ONLY when an address block will be
    // rendered (non-Pickup). For Pickup, there's no address section to
    // align to, so it stays close to Grand Total instead, and the LEFT
    // column gets extra spacing so Invoice No / Ordered Date (which
    // share the same Y) don't collide with it.
    let paymentMethodLabelY: number;
    let paymentMethodValueY: number;

    if (invoice.deliveryMethod?.toLowerCase() !== 'pickup') {
      yPosition += 3;
      paymentMethodLabelY = yPosition;
      paymentMethodValueY = yPosition + 5;

      if (invoice.buildingType === 'Apartment') {
        doc.setFont('helvetica', 'bold');
        doc.text('Address:', 15, yPosition);
        yPosition += 5;
        doc.setFont('helvetica', 'normal');

        const aptAddress = [
          `No : ${invoice.billingInfo.buildingNo || 'N/A'},`,
          `Name : ${invoice.billingInfo.buildingName || 'N/A'},`,
          `Flat : ${invoice.billingInfo.unitNo || 'N/A'},`,
          `Floor : ${invoice.billingInfo.floorNo || 'N/A'},`,
          `Plot No : ${invoice.billingInfo.houseNo || 'N/A'},`,
          `Street Name : ${invoice.billingInfo.street || 'N/A'},`,
          `City : ${invoice.billingInfo.city || 'N/A'}`,
        ];

        aptAddress.forEach((line) => {
          const colonIndex = line.indexOf(':');
          const label = line.substring(0, colonIndex + 1);
          const value = line.substring(colonIndex + 1);

          doc.setTextColor(146, 146, 146); // #929292 in RGB
          doc.text(label, 15, yPosition);

          const labelWidth = doc.getTextWidth(label);
          doc.setTextColor(0, 0, 0);
          doc.text(value, 15 + labelWidth, yPosition);

          yPosition += 5;
        });
      } else {
        doc.setFont('helvetica', 'bold');
        doc.text('Address:', 15, yPosition);
        yPosition += 5;
        doc.setFont('helvetica', 'normal');

        const houseAddress = [
          `Plot No : ${invoice.billingInfo.houseNo || 'N/A'},`,
          `Street Name : ${invoice.billingInfo.street || 'N/A'},`,
          `City : ${invoice.billingInfo.city || 'N/A'}`,
        ];

        houseAddress.forEach((line) => {
          const colonIndex = line.indexOf(':');
          const label = line.substring(0, colonIndex + 1);
          const value = line.substring(colonIndex + 1);

          doc.setTextColor(146, 146, 146);
          doc.text(label, 15, yPosition);

          const labelWidth = doc.getTextWidth(label);
          doc.setTextColor(0, 0, 0);
          doc.text(value, 15 + labelWidth, yPosition);

          yPosition += 5;
        });
      }

      yPosition += 5;
    } else {
      // Pickup: no address block, so Payment Method keeps a fixed
      // small gap under Grand Total, matching the reference image.
      paymentMethodLabelY = rightYStart + 15; // 70
      paymentMethodValueY = rightYStart + 20; // 75

      // Extra spacing on the LEFT column so Invoice No / Ordered Date
      // (which share the same Y) land safely below the Payment Method
      // value on the right, instead of nearly touching it.
      yPosition += 15;
    }

    yPosition += 3;

    // Invoice Details
    const invoiceNoY = yPosition;
    doc.setFont('helvetica', 'bold');
    doc.text('Invoice No:', 15, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(invoice.invoiceNumber || 'N/A', 15, yPosition + 5);
    yPosition += 10;

    yPosition += 3;

    const deliveryMethodY = yPosition;
    doc.setFont('helvetica', 'bold');
    doc.text('Delivery Method:', 15, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(
      invoice.deliveryMethod === 'Pickup' ? 'Instore Pickup' : 'Delivery',
      15,
      yPosition + 5,
    );
    yPosition += 10;

    if (
      invoice.deliveryMethod?.toLowerCase() === 'pickup' &&
      invoice.pickupInfo
    ) {
      // Add space before Pickup Center
      yPosition += 5;

      doc.setFont('helvetica', 'bold');
      const pickupLabel = 'Centre :';
      doc.text(pickupLabel, 15, yPosition);

      // Calculate position for center name with small space
      const centerName = invoice.pickupInfo.centerName || '';
      const spaceWidth = 2; // Small space in mm
      const centerNameX = 15 + doc.getTextWidth(pickupLabel) + spaceWidth;

      doc.setFont('helvetica', 'bold');
      doc.text(centerName, centerNameX, yPosition);

      let addressY = yPosition + 5;

      const addressLines: Array<{ label: string; value: string }> = [];

      if (invoice.pickupInfo.address?.city) {
        addressLines.push({
          label: 'City :',
          value: invoice.pickupInfo.address.city,
        });
      }
      if (invoice.pickupInfo.address?.district) {
        addressLines.push({
          label: 'District :',
          value: invoice.pickupInfo.address.district,
        });
      }
      if (invoice.pickupInfo.address?.province) {
        addressLines.push({
          label: 'Province :',
          value: invoice.pickupInfo.address.province,
        });
      }

      addressLines.forEach(({ label, value }) => {
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(146, 146, 146); // #929292
        doc.text(label, 15, addressY);

        const labelWidth = doc.getTextWidth(label);
        doc.setTextColor(0, 0, 0);
        doc.text(value, 15 + labelWidth + spaceWidth, addressY);

        addressY += 5;
      });

      // Reset to black for anything rendered after this block
      doc.setTextColor(0, 0, 0);

      yPosition = addressY + 10;
    }

    // Add extra space here between Delivery Method and Package Title
    yPosition += 10;

    // Right side details - render Grand Total, Payment Method, Ordered
    // Date, and Scheduled Date using the Y positions captured above.
    doc.setFont('helvetica', 'bold');
    doc.text('Grand Total:', 140, rightYStart);
    doc.setFontSize(11);
    doc.text(
      `Rs. ${formatNumberWithCommas(invoice.grandTotal)}`,
      140,
      rightYStart + 5,
    );
    doc.setFontSize(9);

    const creditPaidAmount = parseNum(String(invoice.creditPaid ?? ''));
    const grandTotalAmount = parseNum(invoice.grandTotal);
    const paymentTypeLabel =
      this.detectPaymentType(
        invoice.paymentMethod,
        invoice.deliveryMethod,
        creditPaidAmount,
        grandTotalAmount,
      ) || 'N/A';

    doc.setFont('helvetica', 'bold');
    doc.text('Payment Method:', 140, paymentMethodLabelY);
    doc.setFont('helvetica', 'normal');
    doc.text(paymentTypeLabel, 140, paymentMethodValueY);

    // Always aligns with Invoice No: / Delivery Method: on the left
    doc.setFont('helvetica', 'bold');
    doc.text('Ordered Date:', 140, invoiceNoY);
    doc.setFont('helvetica', 'normal');
    doc.text(formatDate(invoice.invoiceDate), 140, invoiceNoY + 5);

    doc.setFont('helvetica', 'bold');
    doc.text('Scheduled Date:', 140, deliveryMethodY);
    doc.setFont('helvetica', 'normal');
    doc.text(formatDate(invoice.scheduledDate), 140, deliveryMethodY + 5);

    // Family Pack Items - UPDATED SECTION with units in QTY
    if (invoice.familyPackItems && invoice.familyPackItems.length > 0) {
      for (const pack of invoice.familyPackItems) {
        const estimatedPackHeight = 15 + (pack.packageDetails?.length || 0) * 8;

        if (yPosition + estimatedPackHeight > 250) {
          doc.addPage();
          yPosition = 20;
        }

        const packItemCount = pack.packageDetails?.length || 0;
        const formattedPackItemCount = String(packItemCount).padStart(2, '0');

        doc.setFontSize(9);
        doc.setFont('helvetica', 'bold');
        doc.text(
          `${pack.name || 'N/A'} (${formattedPackItemCount} ${packItemCount === 1 ? 'Item' : 'Items'})`,
          15,
          yPosition,
        );
        // ---- Pack header price: calculated total (struck) + package price ----
        const reviewValue = parseNum(pack.reviewValue);
        const itemsTotal =
          pack.packageDetails?.reduce(
            (sum: number, d: any) => sum + parseNum(d.price),
            0,
          ) || 0;

        const packPrice =
          reviewValue !== 0
            ? itemsTotal +
            parseNum(pack.serviceFee) +
            parseNum(pack.packingFee)
            : parseNum(pack.amount);

        // const calculatedTotal =
        //   itemsTotal +
        //   parseNum(pack.serviceFee) +
        //   parseNum(pack.packingFee);

        // Package price (right aligned, black, bold)
        const packPriceText = `Rs. ${formatNumberWithCommas(packPrice)}`;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(0, 0, 0);
        doc.text(packPriceText, 195, yPosition, { align: 'right' });

        // Temporarily hide the calculated total and its strike-through line.
        // const packPriceWidth = doc.getTextWidth(packPriceText);
        // const shouldStrikeThrough =
        //   reviewValue === 0 && Math.abs(calculatedTotal - packPrice) > 0.01;
        //
        // if (shouldStrikeThrough) {
        //   const oldText = `Rs. ${formatNumberWithCommas(calculatedTotal)}`;
        //   const oldRightX = 195 - packPriceWidth - 3;
        //
        //   doc.setFont('helvetica', 'normal');
        //   doc.setTextColor(0, 0, 0);
        //   doc.text(oldText, oldRightX, yPosition, { align: 'right' });
        //
        //   const oldWidth = doc.getTextWidth(oldText);
        //   doc.setDrawColor(0, 0, 0);
        //   doc.setLineWidth(0.3);
        //   doc.line(
        //     oldRightX - oldWidth,
        //     yPosition - 1.1,
        //     oldRightX,
        //     yPosition - 1.1,
        //   );
        //
        //   doc.setFont('helvetica', 'bold');
        //   doc.setTextColor(0, 0, 0);
        // }
        yPosition += 5;

        doc.setDrawColor(215, 215, 215);
        doc.setLineWidth(0.5);
        doc.line(15, yPosition, 195, yPosition);
        yPosition += 5;

        // UPDATED: Package details table with units in QTY column
        const packDetailsBody = [
          [
            {
              content: 'Index',
              styles: { fillColor: [248, 248, 248], fontStyle: 'bold' },
            },
            {
              content: 'Category',
              styles: { fillColor: [248, 248, 248], fontStyle: 'bold' },
            },
            {
              content: 'Item Description',
              styles: { fillColor: [248, 248, 248], fontStyle: 'bold' },
            },
            // {
            //   content: 'Unit Price (Rs.)',
            //   styles: { fillColor: [248, 248, 248], fontStyle: 'bold' },
            // },
            {
              content: 'QTY (Kg)',
              styles: { fillColor: [248, 248, 248], fontStyle: 'bold' },
            },
            // {
            //   content: 'Amount (Rs.)',
            //   styles: { fillColor: [248, 248, 248], fontStyle: 'bold' },
            // },
          ],
          ...(pack.packageDetails?.map((detail: any, i: number) => {
            const qtyKg = Number(detail.qty) || 0;

            return [
              `${i + 1}.`,
              detail.typeName || 'N/A',
              detail.productName || 'N/A',
              `${qtyKg}\u00A0Kg`,
              // `Rs. ${formatNumberWithCommas(detail.price || 0)}`, // Amount = price value
            ];
          }) || []),
        ];

        // ---- Fees ----
        const serviceFeeValue = parseNum(pack.serviceFee);
        const packingFeeValue = parseNum(pack.packingFee);

        const fees: Array<{ label: string; amount: number }> = [];
        if (serviceFeeValue > 0)
          fees.push({ label: 'Service Fee', amount: serviceFeeValue });
        if (packingFeeValue > 0)
          fees.push({ label: 'Packing Fee', amount: packingFeeValue });

        const TABLE_X = 15;
        const TABLE_W = 180;
        const tableTopY = yPosition;

        // (doc as any).autoTable({
        //   startY: yPosition,
        //   head: [packDetailsBody[0]],
        //   body: packDetailsBody.slice(1),
        //   margin: { left: TABLE_X, right: 15 },
        //   styles: {
        //     fontSize: 9,
        //     cellPadding: { top: 5, right: 4, bottom: 5, left: 4 },
        //     textColor: [0, 0, 0],
        //     overflow: 'linebreak',
        //     valign: 'middle',
        //   },
        //   headStyles: {
        //     fillColor: [248, 248, 248],
        //     textColor: [0, 0, 0],
        //     fontStyle: 'bold',
        //   },
        //   bodyStyles: { textColor: [0, 0, 0] },
        //   alternateRowStyles: {
        //     fillColor: [255, 255, 255],
        //     textColor: [0, 0, 0],
        //   },
        //   showHorizontalLines: false,
        //   showVerticalLines: false,
        //   columnStyles: {
        //     0: { cellWidth: 16, halign: 'left' },
        //     1: { cellWidth: 40, overflow: 'linebreak' },
        //     2: { cellWidth: 50, overflow: 'linebreak' },
        //     3: { cellWidth: 30, overflow: 'visible', halign: 'left' },
        //     // 4: { cellWidth: 44, halign: 'left' }, // Amount column (commented)
        //   },

        //   // Category values -> #676767
        //   didParseCell: (data: any) => {
        //     if (data.section === 'body' && data.column.index === 1) {
        //       data.cell.styles.textColor = [103, 103, 103];
        //     }
        //   },

        //   // Line under the header row
        //   didDrawCell: (data: any) => {
        //     if (data.section === 'head') {
        //       doc.setDrawColor(215, 215, 215);
        //       doc.setLineWidth(0.3);
        //       doc.line(
        //         data.cell.x,
        //         data.cell.y + data.cell.height,
        //         data.cell.x + data.cell.width,
        //         data.cell.y + data.cell.height,
        //       );
        //     }
        //   },
        // });
        (doc as any).autoTable({
          startY: yPosition,
          head: [packDetailsBody[0]],
          body: packDetailsBody.slice(1),
          margin: { left: TABLE_X, right: 15 },
          tableWidth: 'wrap', // let columns fill the available width
          styles: {
            fontSize: 9,
            cellPadding: { top: 5, right: 4, bottom: 5, left: 4 },
            textColor: [0, 0, 0],
            overflow: 'linebreak',
            valign: 'middle',
          },
          headStyles: {
            fillColor: [248, 248, 248],
            textColor: [0, 0, 0],
            fontStyle: 'bold',
          },
          bodyStyles: { textColor: [0, 0, 0] },
          alternateRowStyles: {
            fillColor: [255, 255, 255],
            textColor: [0, 0, 0],
          },
          showHorizontalLines: false,
          showVerticalLines: false,
          columnStyles: {
            0: { cellWidth: 16, halign: 'left' },
            1: { cellWidth: 44, overflow: 'linebreak' },
            2: { cellWidth: 70, overflow: 'linebreak' },
            3: { cellWidth: 50, overflow: 'visible', halign: 'left' },
            // 4: { cellWidth: 44, halign: 'left' }, // Amount column removed
          },
          didParseCell: (data: any) => {
            if (data.section === 'body' && data.column.index === 1) {
              data.cell.styles.textColor = [103, 103, 103];
            }
          },
          didDrawCell: (data: any) => {
            if (data.section === 'head') {
              doc.setDrawColor(215, 215, 215);
              doc.setLineWidth(0.3);
              doc.line(
                data.cell.x,
                data.cell.y + data.cell.height,
                data.cell.x + data.cell.width,
                data.cell.y + data.cell.height,
              );
            }
          },
        });

        let tableBottomY = (doc as any).lastAutoTable.finalY;

        // ---- Additional Charges box ----
        // if (fees.length > 0) {
        //   const ROW_H = 9;
        //   const boxH = Math.max(fees.length * ROW_H + 8, 22);
        //   const boxX = TABLE_X + 5;
        //   const boxW = TABLE_W - 10;
        //
        //   // separator line between items and the box
        //   doc.setDrawColor(229, 231, 235);
        //   doc.setLineWidth(0.3);
        //   doc.line(boxX, tableBottomY + 2, boxX + boxW, tableBottomY + 2);
        //
        //   const boxY = tableBottomY + 5;
        //
        //   // background #F2F6FE
        //   doc.setFillColor(242, 246, 254);
        //   doc.roundedRect(boxX, boxY, boxW, boxH, 3, 3, 'F');
        //
        //   // left text (#000000)
        //   doc.setTextColor(0, 0, 0);
        //   doc.setFont('helvetica', 'bold');
        //   doc.setFontSize(10);
        //   doc.text('Additional Charges', boxX + 6, boxY + 8);
        //
        //   doc.setFont('helvetica', 'normal');
        //   doc.setFontSize(8);
        //   doc.text('Service Fee & Packing Fee*', boxX + 6, boxY + 13);
        //
        //   // middle divider (#8097C7) at QTY column start
        //   doc.setDrawColor(128, 151, 199);
        //   doc.setLineWidth(0.3);
        //   doc.line(121, boxY + 4, 121, boxY + boxH - 4);
        //
        //   // labels (QTY column) + amounts (Amount column)
        //   doc.setFontSize(9);
        //   doc.setFont('helvetica', 'normal');
        //   fees.forEach((fee, i) => {
        //     const textY = boxY + 9 + i * ROW_H;
        //     doc.text(fee.label, 125, textY);
        //     doc.text(`Rs. ${formatNumberWithCommas(fee.amount)}`, 155, textY);
        //   });
        //
        //   tableBottomY = boxY + boxH + 4; // bottom padding inside the card
        // }

        // ---- Outer rounded border (whole card) ----
        doc.setDrawColor(215, 215, 215);
        doc.setLineWidth(0.3);
        doc.roundedRect(
          TABLE_X,
          tableTopY,
          TABLE_W,
          tableBottomY - tableTopY,
          3,
          3,
          'S',
        );

        // reset for the next content
        doc.setTextColor(0, 0, 0);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);

        yPosition = tableBottomY + 10;
      }
    }

    // Additional Items - UPDATED with units in QTY
    if (invoice.additionalItems && invoice.additionalItems.length > 0) {
      yPosition += 5;

      const estimatedAdditionalItemsHeight =
        15 + invoice.additionalItems.length * 8;

      if (yPosition + estimatedAdditionalItemsHeight > 250) {
        doc.addPage();
        yPosition = 20;
      }

      // Calculate total amount for additional items
      const additionalItemsTotalAmount = invoice.additionalItems.reduce(
        (total, item) => {
          return total + parseFloat(item.normalPrice || '0');
        },
        0,
      );

      const hasFamilyPacks =
        invoice.familyPackItems && invoice.familyPackItems.length > 0;

      const itemCount = invoice.additionalItems.length;
      const formattedCount = String(itemCount).padStart(2, '0');
      const itemLabel = itemCount === 1 ? 'Item' : 'Items';

      let addTitle;
      if (invoice.orderApp === 'Marketplace') {
        addTitle = hasFamilyPacks
          ? ` Additional Items  (${formattedCount} ${itemLabel})`
          : ` Your Selected Items (${formattedCount} ${itemLabel})`;
      } else if (invoice.orderApp === 'Dash') {
        addTitle = hasFamilyPacks
          ? ` Additional Items  (${formattedCount} ${itemLabel})`
          : ` Custom Items (${formattedCount} ${itemLabel})`;
      } else {
        addTitle = hasFamilyPacks
          ? ` Custom Items (${formattedCount} ${itemLabel})`
          : ` Custom Items (${formattedCount} ${itemLabel})`;
      }

      doc.setFontSize(9);
      doc.setFont('helvetica', 'bold');
      doc.text(addTitle, 15, yPosition);
      doc.text(
        `Rs. ${formatNumberWithCommas(additionalItemsTotalAmount.toFixed(2))}`,
        195,
        yPosition,
        { align: 'right' },
      );
      yPosition += 5;

      doc.setDrawColor(215, 215, 215);
      doc.setLineWidth(0.5);
      doc.line(15, yPosition, 195, yPosition);
      yPosition += 5;

      const additionalItemsBody = [
        [
          {
            content: 'Index',
            styles: { fillColor: [243, 244, 246], fontStyle: 'bold' },
          },
          {
            content: 'Item Description',
            styles: { fillColor: [243, 244, 246], fontStyle: 'bold' },
          },
          {
            content: 'Unit Price (Rs.)',
            styles: { fillColor: [243, 244, 246], fontStyle: 'bold' },
          },
          {
            content: 'QTY',
            styles: { fillColor: [243, 244, 246], fontStyle: 'bold' },
          },
          {
            content: 'Amount (Rs.)',
            styles: { fillColor: [243, 244, 246], fontStyle: 'bold' },
          },
        ],
        ...invoice.additionalItems.map((it, i) => {
          const rawQty = parseFloat(it.quantity || '1') || 1;
          const quantity = it.quantity === '0.00' ? 1 : rawQty;
          const amount = parseNum(it.normalPrice);

          const isGrams =
            String(it.unit || '')
              .trim()
              .toLowerCase() === 'g';

          // Price per 1 Kg (or per item if not weight-based)
          const qtyInBaseUnit = isGrams ? quantity / 1000 : quantity;
          const unitPrice = amount / qtyInBaseUnit;

          return [
            `${i + 1}.`,
            it.name || 'N/A',
            `Rs. ${formatNumberWithCommas(unitPrice)}`,
            `${quantity} ${it.unit || ''}`.trim(),
            `Rs. ${formatNumberWithCommas(amount)}`,
          ];
        }),
      ];

      (doc as any).autoTable({
        startY: yPosition,
        head: [additionalItemsBody[0]],
        body: additionalItemsBody.slice(1),
        margin: { left: 15, right: 15 },
        columnStyles: {
          3: { overflow: 'visible' },
        },
        styles: {
          fontSize: 9,
          cellPadding: { top: 4, right: 6, bottom: 4, left: 6 },
          textColor: [0, 0, 0],
        },
        headStyles: {
          fillColor: [243, 244, 246],
          textColor: [0, 0, 0],
          fontStyle: 'bold',
        },

        bodyStyles: {
          textColor: [0, 0, 0],
        },
        alternateRowStyles: {
          fillColor: [255, 255, 255],
        },
        tableLineColor: [209, 213, 219],
        tableLineWidth: 0.5,
        showHorizontalLines: false,
        showVerticalLines: false,
      });

      yPosition = (doc as any).lastAutoTable.finalY + 10;
    }

    // Grand Total Section
    const estimatedTotalHeight =
      30 + (invoice.familyPackItems?.length || 0) * 5;
    if (yPosition + estimatedTotalHeight > 250) {
      doc.addPage();
      yPosition = 20;
    }

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('Grand Total for all items', 15, yPosition);
    yPosition += 3;

    doc.setDrawColor(215, 215, 215);
    doc.setLineWidth(0.5);
    doc.line(15, yPosition, 195, yPosition);
    yPosition += 0.5;

    // Create grand total body with individual packages
    const grandTotalBody: any[] = [];

    // Show each package individually instead of a combined package total.
    if (invoice.familyPackItems && invoice.familyPackItems.length > 0) {
      for (const pack of invoice.familyPackItems) {
        const reviewValue = parseNum(pack.reviewValue);
        const packageDetailsTotal =
          pack.packageDetails?.reduce(
            (sum: number, detail: any) => sum + parseNum(detail.price),
            0,
          ) || 0;
        const effectivePackAmount =
          reviewValue !== 0
            ? packageDetailsTotal +
            parseNum(pack.serviceFee) +
            parseNum(pack.packingFee)
            : parseNum(pack.amount);

        grandTotalBody.push([
          pack.name || 'Package',
          {
            content: `Rs. ${formatNumberWithCommas(effectivePackAmount.toFixed(2))}`,
            styles: { halign: 'right' },
          },
        ]);

        if (reviewValue > 0) {
          grandTotalBody.push([
            {
              content: `An additional Rs. ${formatNumberWithCommas(reviewValue.toFixed(2))} has been charged for package modifications requested by the customer during the review process.`,
              colSpan: 2,
              styles: { textColor: [11, 85, 221], fontStyle: 'normal', fontSize: 8 },
            },
          ]);
        } else if (reviewValue < 0) {
          grandTotalBody.push([
            {
              content: `An amount of Rs. ${formatNumberWithCommas(Math.abs(reviewValue).toFixed(2))} has been deducted due to package modifications made by the customer during the review process.`,
              colSpan: 2,
              styles: { textColor: [11, 85, 221], fontStyle: 'normal', fontSize: 8 },
            },
          ]);
        }
      }
    }

    // Add additional items total if they exist
    if (invoice.additionalItems && invoice.additionalItems.length > 0) {
      const additionalItemsTotal = invoice.additionalItems.reduce(
        (total, item) => {
          return total + parseFloat(item.normalPrice || '0');
        },
        0,
      );

      const hasFamilyPacks =
        invoice.familyPackItems && invoice.familyPackItems.length > 0;

      // MODIFIED: Determine label based on orderApp
      let label: string;
      if (invoice.orderApp === 'Marketplace') {
        label = hasFamilyPacks ? 'Additional Items' : 'Your Selected Items';
      } else if (invoice.orderApp === 'Dash') {
        label = hasFamilyPacks ? 'Additional Items' : 'Custom Items';
      } else {
        label = hasFamilyPacks ? 'Custom Items' : 'Custom Items';
      }

      grandTotalBody.push([
        label,
        `Rs. ${formatNumberWithCommas(additionalItemsTotal.toFixed(2))}`,
      ]);
    }

    // Add delivery fee and discount
    const deliveryFeeValue = parseNum(invoice.deliveryFee);
    // Subscription orders always show the Delivery Fee row, even at 0
    if (
      invoice.deliveryMethod !== 'Pickup' &&
      (deliveryFeeValue > 0 || invoice.ordType === 'Subscription')
    ) {
      grandTotalBody.push([
        'Delivery Fee',
        `Rs. ${formatNumberWithCommas(invoice.deliveryFee)}`,
      ]);
    }

    const discountValue = parseNum(invoice.discount);
    if (discountValue > 0) {
      grandTotalBody.push([
        'Discount',
        `Rs. ${formatNumberWithCommas(invoice.discount)}`,
      ]);
    }

    // Add service fee between Discount and Coupon Discount
    const svrFee =
      parseNum(invoice.grandTotal) -
      invoice.additionalItems.reduce(
        (total, item) => total + parseFloat(item.amount || '0'),
        0,
      ) -
      parseNum(invoice.deliveryFee);

    if (
      invoice.orderApp !== 'Marketplace' &&
      invoice.additionalItems &&
      invoice.additionalItems.length > 0 &&
      (!invoice.familyPackItems || invoice.familyPackItems.length === 0)
    ) {
      grandTotalBody.push([
        'Service Fee',
        `Rs. ${formatNumberWithCommas(svrFee)}`,
      ]);
    }

    // Add coupon discount only if it has a value greater than 0
    const couponValue = parseNum(invoice.billingInfo.couponValue);
    if (couponValue > 0) {
      grandTotalBody.push([
        'Coupon Discount',
        `Rs. ${formatNumberWithCommas(invoice.billingInfo.couponValue)}`,
      ]);
    }

    // Calculate final grand total
    const familyPackTotal =
      invoice.familyPackItems?.reduce(
        (total, pack) => {
          const reviewValue = parseNum(pack.reviewValue);
          if (reviewValue !== 0) {
            const packageDetailsTotal =
              pack.packageDetails?.reduce(
                (sum: number, detail: any) => sum + parseNum(detail.price),
                0,
              ) || 0;
            return (
              total +
              packageDetailsTotal +
              parseNum(pack.serviceFee) +
              parseNum(pack.packingFee)
            );
          }
          return total + parseNum(pack.amount);
        },
        0,
      ) || 0;

    const additionalItemsTotalAmount =
      invoice.additionalItems?.reduce(
        (total, item) => total + parseFloat(item.amount || '0'),
        0,
      ) || 0;

    const deliveryFeeTotal =
      invoice.deliveryMethod !== 'Pickup' ? parseNum(invoice.deliveryFee) : 0;

    const serviceFee =
      invoice.orderApp !== 'Marketplace' &&
        invoice.additionalItems &&
        invoice.additionalItems.length > 0 &&
        (!invoice.familyPackItems || invoice.familyPackItems.length === 0)
        ? 180
        : 0;

    const finalGrandTotal = parseNum(invoice.grandTotal);

    // Add final total
    grandTotalBody.push([
      {
        content: 'Grand Total',
        styles: { fontStyle: 'bold', textColor: [0, 0, 0] },
      },
      {
        content: `Rs. ${formatNumberWithCommas(finalGrandTotal.toFixed(2))}`,
        styles: { fontStyle: 'bold', textColor: [0, 0, 0] },
      },
    ]);

    const borderRowIndex = grandTotalBody.length - 2;

    const GREEN_COLOR: [number, number, number] = [22, 163, 74];
    const ORANGE_COLOR: [number, number, number] = [217, 119, 6];

    // Card / cash rows: green once paid, orange while pending.
    // (Polygon Wallet credit is always already paid, so it stays green.)
    const isPaid = Number(invoice.isPaid) === 1;
    const paymentStatusColor = isPaid ? GREEN_COLOR : ORANGE_COLOR;

    const creditPaidNum = parseNum(invoice.creditPaid as any);
    const normalizedPaymentMethod = String(invoice.paymentMethod || '')
      .trim()
      .toLowerCase();
    const isCardPayment =
      normalizedPaymentMethod.includes('card') ||
      normalizedPaymentMethod.includes('credit') ||
      paymentTypeLabel.includes('Online Transfer');
    const hasCreditPaid =
      invoice.creditPaid !== null &&
      invoice.creditPaid !== undefined &&
      creditPaidNum > 0;
    const remainingAfterCredit = finalGrandTotal - creditPaidNum;

    const isPickup = invoice.deliveryMethod?.toLowerCase() === 'pickup';
    const isFreeDeliveryCouponApplied = !!invoice.hasFreeDeliveryCoupon;

    // Check every field the status might come in on
    const rawStatus =
      (invoice as any).status ??
      (invoice as any).orderStatus ??
      (invoice as any).deliveryStatus ??
      '';
    const invoiceStatus = String(rawStatus).trim().toLowerCase();
    const isDelivered = invoiceStatus === 'delivered';

    const cashLabel = isPickup
      ? 'Cash On Pickup'
      : isDelivered
        ? 'Cash On Delivery'
        : 'Cash On Delivery';

    // The "charges might change" note only makes sense before delivery
    let showDeliveryNote = false;

    const pushPaymentRow = (
      label: string,
      amount: number,
      color: [number, number, number],
    ) => {
      grandTotalBody.push([
        { content: label, styles: { fontStyle: 'bold', textColor: color } },
        {
          content: `Rs. ${formatNumberWithCommas(amount.toFixed(2))}`,
          styles: { fontStyle: 'bold', textColor: color },
        },
      ]);
    };

    const pushCashRow = (amount: number) => {
      pushPaymentRow(cashLabel, amount, paymentStatusColor);
      if (!isPickup && !isDelivered && !isFreeDeliveryCouponApplied) {
        showDeliveryNote = true;
      }
    };

    if (hasCreditPaid) {
      pushPaymentRow('Polygon Wallet Used', creditPaidNum, GREEN_COLOR);

      if (remainingAfterCredit > 0.01) {
        if (isCardPayment) {
          pushPaymentRow(
            'Online Transferred Amount',
            remainingAfterCredit,
            paymentStatusColor,
          );
        } else {
          pushCashRow(remainingAfterCredit);
        }
      }
    } else {
      if (isCardPayment) {
        pushPaymentRow(
          'Online Transferred Amount',
          finalGrandTotal,
          paymentStatusColor,
        );
      } else {
        pushCashRow(finalGrandTotal);
      }
    }

    // Create the table
    (doc as any).autoTable({
      startY: yPosition,
      body: grandTotalBody,
      margin: { left: 15, right: 15 },
      columnStyles: {
        0: { cellWidth: 130, halign: 'left' },
        1: { cellWidth: 50, halign: 'right' },
      },
      styles: {
        fontSize: 9,
        cellPadding: { top: 2, right: 2, bottom: 2, left: 2 },
        lineWidth: 0,
      },
      bodyStyles: {
        lineWidth: 0,
      },
      alternateRowStyles: {
        fillColor: [255, 255, 255],
      },
      didParseCell: (data: any) => {
        if (data.section !== 'body') return;

        const rawContent =
          typeof data.cell.raw === 'object'
            ? data.cell.raw.content
            : data.cell.raw;
        const cellText = String(rawContent || '');

        if (
          cellText.startsWith('An additional Rs.') ||
          cellText.startsWith('An amount of Rs.')
        ) {
          data.cell.styles.cellPadding = {
            top: 1,
            right: 2,
            bottom: 5,
            left: 7,
          };
        } else if (data.column.index === 0) {
          data.cell.styles.cellPadding = {
            top: 2,
            right: 2,
            bottom: 1,
            left: 2,
          };
        }
      },
      didDrawCell: (data: any) => {
        if (data.row.index === borderRowIndex) {
          doc.setDrawColor(0, 0, 0);
          doc.setLineWidth(0.5);
          doc.line(
            data.cell.x,
            data.cell.y + data.cell.height,
            data.cell.x + data.cell.width,
            data.cell.y + data.cell.height,
          );
        }

        if (data.section === 'body' && data.column.index === 0) {
          const rawContent =
            typeof data.cell.raw === 'object'
              ? data.cell.raw.content
              : data.cell.raw;
          const cellText = String(rawContent || '');

          if (
            cellText.startsWith('An additional Rs.') ||
            cellText.startsWith('An amount of Rs.')
          ) {
            doc.setFillColor(255, 255, 255);
            doc.rect(
              data.cell.x,
              data.cell.y,
              data.cell.width,
              data.cell.height,
              'F',
            );

            const iconX = data.cell.x + 2.2;
            const iconY = data.cell.y + 3.2;
            doc.setFillColor(11, 85, 221);
            doc.setDrawColor(11, 85, 221);
            doc.circle(iconX, iconY, 1.35, 'FD');

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(5);
            doc.setTextColor(255, 255, 255);
            doc.text('i', iconX, iconY + 0.8, { align: 'center' });

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8);
            doc.setTextColor(11, 85, 221);
            const noteLines = doc.splitTextToSize(
              cellText,
              data.cell.width - 9,
            );
            doc.text(noteLines, iconX + 3.2, data.cell.y + 4.2);
          }
        }
      },
    });

    yPosition = (doc as any).lastAutoTable.finalY + 2;

    if (showDeliveryNote) {
      const noteText =
        'The delivery charges might be different on the day of delivery. Your Grand Total might be changed then.';

      const iconX = 16;
      const iconRadius = 1.6;
      const textX = iconX + iconRadius + 2.5;

      const iconY = yPosition - 1;

      // Draw filled circle (info icon background)
      doc.setDrawColor(80, 80, 80);
      doc.setFillColor(30, 30, 30);
      doc.circle(iconX, iconY, iconRadius, 'F');

      // Draw the "i" inside the circle
      doc.setFontSize(6);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(255, 255, 255);
      doc.text('i', iconX, iconY + 0.9, { align: 'center' });

      // Draw the note text next to the icon
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(90, 90, 90);
      doc.text(noteText, textX, yPosition);

      doc.setTextColor(0, 0, 0);
      yPosition += 6;
    }

    yPosition += 4;

    // UPDATED REMARKS SECTION (WITHOUT UNDERLINE)
    const estimatedRemarksHeight = 50;
    if (yPosition + estimatedRemarksHeight > 250) {
      doc.addPage();
      yPosition = 20;
    }

    // Remarks Title without underline
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('Remarks:', 15, yPosition);
    yPosition += 8;

    // Remarks content
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    const remarks = [
      'Kindly inspect all goods at the time of delivery to ensure accuracy and condition.',
      '',
      'Polygon does not accept returns under any circumstances.',
      '',
      'Please report any issues or discrepancies within 24 hours of delivery to ensure prompt attention.',
      '',
      'For any assistance, feel free to contact our customer service team.',
    ];

    remarks.forEach((remark) => {
      if (remark) {
        doc.text(remark, 15, yPosition);
      }
      yPosition += 4;
    });

    // Footer
    yPosition += 20;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'italic', 'bold');
    doc.text('Thank you for shopping with us!', 105, yPosition, {
      align: 'center',
    });

    yPosition += 10;
    doc.setFontSize(9);
    doc.setFont('helvetica', 'italic');
    doc.text(
      'WE WILL SEND YOU MORE OFFERS , LOWEST PRICED VEGGIES FROM US.',
      105,
      yPosition,
      { align: 'center' },
    );

    yPosition += 15;
    doc.setTextColor(128, 128, 128);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.text(
      '- THIS IS A COMPUTER GENERATED INVOICE, THUS NO SIGNATURE REQUIRED -',
      105,
      yPosition,
      { align: 'center' },
    );

    yPosition += 5;

    const now = new Date();
    const generatedTime = now.toLocaleTimeString('en-US', {
      timeZone: 'Asia/Colombo',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
    const generatedDate = now.toLocaleDateString('en-US', {
      timeZone: 'Asia/Colombo',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    doc.text(
      `- GENERATED AT : ${generatedTime}, ${generatedDate} -`,
      105,
      yPosition,
      { align: 'center' },
    );

    // Save the PDF
    doc.save(`Post_Invoice_${invoice.invoiceNumber || 'unknown'}.pdf`);
  }

  private async getLogoUrl(): Promise<string | null> {
    try {
      const logoPath = 'assets/images/POLYGON_LOGO_NEW.png';
      const logoBlob = (await this.http
        .get(logoPath, { responseType: 'blob' })
        .toPromise()) as Blob;

      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async () => {
          const originalDataUrl = reader.result as string;

          const img = new Image();
          img.src = originalDataUrl;
          await img.decode();

          const targetWidth = 780;
          const targetHeight = 240;

          let width = img.width;
          let height = img.height;

          const needsResize = width > targetWidth || height > targetHeight;

          if (needsResize) {
            const widthRatio = targetWidth / width;
            const heightRatio = targetHeight / height;
            const scale = Math.min(widthRatio, heightRatio);

            width = Math.round(width * scale);
            height = Math.round(height * scale);

            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');

            if (ctx) {
              ctx.imageSmoothingEnabled = true;
              ctx.imageSmoothingQuality = 'high';
              ctx.drawImage(img, 0, 0, width, height);

              const optimizedDataUrl = canvas.toDataURL('image/png');
              resolve(optimizedDataUrl);
              return;
            }
          }

          resolve(originalDataUrl);
        };
        reader.onerror = reject;
        reader.readAsDataURL(logoBlob);
      });
    } catch (error) {
      console.error('Error loading logo:', error);
      return null;
    }
  }

  private detectPaymentType(
    payType: string,
    deliveryMethod: string,
    creditPaid: number,
    grandTotal: number,
  ): string {
    const isPickup = deliveryMethod?.toLowerCase().includes('pickup');
    const hasCredit = creditPaid > 0;
    const fullyCoveredByCredit = hasCredit && creditPaid >= grandTotal - 0.01;

    if (fullyCoveredByCredit) {
      return 'Polygon Wallet';
    }

    const normalizedPayType = String(payType || '').trim().toLowerCase();
    if (
      normalizedPayType.includes('card') ||
      normalizedPayType.includes('credit') ||
      normalizedPayType.includes('online')
    ) {
      return hasCredit ? 'Online Transfer + Polygon Wallet' : 'Online Transfer';
    }

    // Cash
    const base = isPickup ? 'Cash on Pickup' : 'Cash on Delivery';
    return hasCredit ? `${base} + Polygon Wallet` : base;
  }
}
