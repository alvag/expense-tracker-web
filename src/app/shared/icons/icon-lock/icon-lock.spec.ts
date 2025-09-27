import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IconLock } from './icon-lock';

describe('IconLock', () => {
  let component: IconLock;
  let fixture: ComponentFixture<IconLock>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IconLock],
    }).compileComponents();

    fixture = TestBed.createComponent(IconLock);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
