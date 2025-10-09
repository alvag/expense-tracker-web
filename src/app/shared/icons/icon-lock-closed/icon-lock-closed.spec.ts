import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';

import { IconLockClosed } from './icon-lock-closed';

describe('IconLockClosed', () => {
  let component: IconLockClosed;
  let fixture: ComponentFixture<IconLockClosed>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IconLockClosed],
      providers: [provideZoneChangeDetection({ eventCoalescing: true })],
    }).compileComponents();

    fixture = TestBed.createComponent(IconLockClosed);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
