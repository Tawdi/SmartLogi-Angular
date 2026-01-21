import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TrackingComponent } from './tracking';

describe('TrackingComponent', () => {
  let component: TrackingComponent;
  let fixture: ComponentFixture<TrackingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TrackingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TrackingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display error for empty tracking number', () => {
    component.trackingNumber.set('');
    component.trackPackage();
    expect(component.error()).toBe('Veuillez saisir un numéro de suivi');
  });

  it('should find tracking info for valid number', async () => {
    component.trackingNumber.set('SL123456789');
    component.trackPackage();

    // Wait for async operation
    await new Promise(resolve => setTimeout(resolve, 1600));

    expect(component.trackingInfo()).toBeTruthy();
    expect(component.trackingInfo()?.trackingNumber).toBe('SL123456789');
  });

  it('should show error for invalid tracking number', async () => {
    component.trackingNumber.set('INVALID123');
    component.trackPackage();

    // Wait for async operation
    await new Promise(resolve => setTimeout(resolve, 1600));

    expect(component.error()).toBe('Numéro de suivi introuvable. Vérifiez le numéro saisi.');
  });

  it('should reset search correctly', () => {
    component.trackingNumber.set('SL123456789');
    component.trackingInfo.set({
      trackingNumber: 'SL123456789',
      status: 'en_transit',
      currentLocation: 'Test location',
      estimatedDelivery: '2026-01-17',
      recipient: 'Test recipient',
      sender: 'Test sender',
      timeline: []
    });
    component.error.set('Test error');

    component.resetSearch();

    expect(component.trackingNumber()).toBe('');
    expect(component.trackingInfo()).toBeNull();
    expect(component.error()).toBe('');
  });
});
