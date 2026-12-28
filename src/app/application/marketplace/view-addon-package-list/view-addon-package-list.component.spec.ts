import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewAddonPackageListComponent } from './view-addon-package-list.component';

describe('ViewAddonPackageListComponent', () => {
  let component: ViewAddonPackageListComponent;
  let fixture: ComponentFixture<ViewAddonPackageListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewAddonPackageListComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ViewAddonPackageListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
