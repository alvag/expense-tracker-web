import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';

import { IconFacebook } from './icon-facebook';

describe('IconFacebook', () => {
  let component: IconFacebook;
  let fixture: ComponentFixture<IconFacebook>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IconFacebook],
      providers: [provideZoneChangeDetection({ eventCoalescing: true })],
    }).compileComponents();

    fixture = TestBed.createComponent(IconFacebook);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
