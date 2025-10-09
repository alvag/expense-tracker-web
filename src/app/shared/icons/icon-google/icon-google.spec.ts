import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';

import { IconGoogle } from './icon-google';

describe('IconGoogle', () => {
  let component: IconGoogle;
  let fixture: ComponentFixture<IconGoogle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IconGoogle],
      providers: [provideZoneChangeDetection({ eventCoalescing: true })],
    }).compileComponents();

    fixture = TestBed.createComponent(IconGoogle);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
