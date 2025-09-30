import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { of } from 'rxjs';

import { ResetPassword } from './reset-password';

describe('ResetPassword', () => {
  const setup = async (token: string | null) => {
    const navigate = jasmine.createSpy('navigate');

    await TestBed.configureTestingModule({
      imports: [ResetPassword],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap(token ? { token } : {}),
            },
            queryParamMap: of(convertToParamMap(token ? { token } : {})),
          },
        },
        {
          provide: Router,
          useValue: { navigate },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(ResetPassword);
    fixture.detectChanges();

    return { fixture, navigate };
  };

  afterEach(() => TestBed.resetTestingModule());

  it('should create when token is present', async () => {
    const { fixture, navigate } = await setup('stub-token');
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
    expect(navigate).not.toHaveBeenCalled();
  });

  it('should redirect to login when token is missing', async () => {
    const { navigate } = await setup(null);

    expect(navigate).toHaveBeenCalledWith(['/auth/login']);
  });
});
