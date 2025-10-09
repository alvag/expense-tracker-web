import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';

import { IconLock } from './icon-lock';

describe('IconLock', () => {
  let component: IconLock;
  let fixture: ComponentFixture<IconLock>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IconLock],
      providers: [provideZoneChangeDetection({ eventCoalescing: true })],
    }).compileComponents();

    fixture = TestBed.createComponent(IconLock);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
