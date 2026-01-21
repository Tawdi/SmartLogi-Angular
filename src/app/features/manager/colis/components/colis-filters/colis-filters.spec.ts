import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ColisFilters } from './colis-filters';

describe('ColisFilters', () => {
  let component: ColisFilters;
  let fixture: ComponentFixture<ColisFilters>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ColisFilters]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ColisFilters);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
