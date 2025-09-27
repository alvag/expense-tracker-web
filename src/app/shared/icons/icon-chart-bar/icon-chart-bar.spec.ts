import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IconChartBar } from './icon-chart-bar';

describe('IconChartBar', () => {
  let component: IconChartBar;
  let fixture: ComponentFixture<IconChartBar>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IconChartBar],
    }).compileComponents();

    fixture = TestBed.createComponent(IconChartBar);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
