import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IconMoneyCircle } from './icon-money-circle';

describe('IconMoneyCircle', () => {
  let component: IconMoneyCircle;
  let fixture: ComponentFixture<IconMoneyCircle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IconMoneyCircle],
    }).compileComponents();

    fixture = TestBed.createComponent(IconMoneyCircle);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
