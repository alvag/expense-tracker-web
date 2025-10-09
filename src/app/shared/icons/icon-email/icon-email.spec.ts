import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';

import { IconEmail } from './icon-email';

describe('IconEmail', () => {
  let component: IconEmail;
  let fixture: ComponentFixture<IconEmail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IconEmail],
      providers: [provideZoneChangeDetection({ eventCoalescing: true })],
    }).compileComponents();

    fixture = TestBed.createComponent(IconEmail);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
