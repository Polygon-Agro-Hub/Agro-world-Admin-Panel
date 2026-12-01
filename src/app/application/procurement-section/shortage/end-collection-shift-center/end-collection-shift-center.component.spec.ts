import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EndCollectionShiftCenterComponent } from './end-collection-shift-center.component';

describe('EndCollectionShiftCenterComponent', () => {
  let component: EndCollectionShiftCenterComponent;
  let fixture: ComponentFixture<EndCollectionShiftCenterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EndCollectionShiftCenterComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(EndCollectionShiftCenterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
