import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';

import { IconMoneyCircle } from './icon-money-circle';

describe('IconMoneyCircle', () => {
  let component: IconMoneyCircle;
  let fixture: ComponentFixture<IconMoneyCircle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IconMoneyCircle],
      providers: [provideZoneChangeDetection({ eventCoalescing: true })],
    }).compileComponents();

    fixture = TestBed.createComponent(IconMoneyCircle);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
