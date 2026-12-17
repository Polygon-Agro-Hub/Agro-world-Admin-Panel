import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { RecurringPlanOrdersComponent } from './recurring-plan-orders.component';

describe('RecurringPlanOrdersComponent', () => {
  let component: RecurringPlanOrdersComponent;
  let fixture: ComponentFixture<RecurringPlanOrdersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RecurringPlanOrdersComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(RecurringPlanOrdersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
