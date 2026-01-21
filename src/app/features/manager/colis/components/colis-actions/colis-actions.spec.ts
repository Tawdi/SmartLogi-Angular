import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ColisActions } from './colis-actions';

describe('ColisActions', () => {
  let component: ColisActions;
  let fixture: ComponentFixture<ColisActions>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ColisActions]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ColisActions);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
