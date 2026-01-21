import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ColisTable } from './colis-table';

describe('ColisTable', () => {
  let component: ColisTable;
  let fixture: ComponentFixture<ColisTable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ColisTable]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ColisTable);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
