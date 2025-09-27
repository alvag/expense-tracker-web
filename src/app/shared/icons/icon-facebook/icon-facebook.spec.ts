import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IconFacebook } from './icon-facebook';

describe('IconFacebook', () => {
  let component: IconFacebook;
  let fixture: ComponentFixture<IconFacebook>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IconFacebook],
    }).compileComponents();

    fixture = TestBed.createComponent(IconFacebook);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
