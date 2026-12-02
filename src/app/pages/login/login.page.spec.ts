import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import {
  ActivatedRoute,
  convertToParamMap,
  Router,
  RouterModule,
} from '@angular/router';
import {
  AlertController,
  IonicModule,
  LoadingController,
} from '@ionic/angular/lazy';
import { vi } from 'vitest';
import { Auth as AuthService } from '../../services/auth';
import { LoginPage } from './login.page';

describe('LoginPage', () => {
  let component: LoginPage;
  let fixture: ComponentFixture<LoginPage>;
  let authServiceMock: {
    login: ReturnType<typeof vi.fn>;
    register: ReturnType<typeof vi.fn>;
  };
  let loadingElement: {
    present: ReturnType<typeof vi.fn>;
    dismiss: ReturnType<typeof vi.fn>;
  };
  let alertElement: { present: ReturnType<typeof vi.fn> };
  let alertControllerMock: { create: ReturnType<typeof vi.fn> };
  let router: Router;

  beforeEach(async () => {
    authServiceMock = {
      login: vi.fn(),
      register: vi.fn(),
    };
    loadingElement = {
      present: vi.fn().mockResolvedValue(undefined),
      dismiss: vi.fn().mockResolvedValue(true),
    };
    alertElement = {
      present: vi.fn().mockResolvedValue(undefined),
    };
    alertControllerMock = {
      create: vi.fn().mockResolvedValue(alertElement),
    };

    await TestBed.configureTestingModule({
      declarations: [LoginPage],
      imports: [
        IonicModule.forRoot(),
        ReactiveFormsModule,
        RouterModule.forRoot([]),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: AuthService, useValue: authServiceMock },
        {
          provide: LoadingController,
          useValue: { create: vi.fn().mockResolvedValue(loadingElement) },
        },
        { provide: AlertController, useValue: alertControllerMock },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: convertToParamMap({ returnUrl: '/grafos' }),
            },
          },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(LoginPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create with invalid empty form', () => {
    expect(component).toBeTruthy();
    expect(component.credentials.invalid).toBe(true);
  });

  it('should not call authService.register when form is invalid', async () => {
    await component.register();
    expect(authServiceMock.register).not.toHaveBeenCalled();
  });

  it('should navigate to returnUrl on successful login', async () => {
    const navigateSpy = vi
      .spyOn(router, 'navigateByUrl')
      .mockResolvedValue(true);
    authServiceMock.login.mockResolvedValue({ user: { user: {} }, error: null });

    component.credentials.setValue({
      email: 'teste@exemplo.com',
      password: 'password123',
    });

    await component.login();

    expect(authServiceMock.login).toHaveBeenCalledWith({
      email: 'teste@exemplo.com',
      password: 'password123',
    });
    expect(navigateSpy).toHaveBeenCalledWith('/grafos', { replaceUrl: true });
    expect(loadingElement.dismiss).toHaveBeenCalled();
  });

  it('should show error alert when login fails', async () => {
    authServiceMock.login.mockResolvedValue({
      user: null,
      error: 'E-mail ou senha incorretos.',
    });

    component.credentials.setValue({
      email: 'teste@exemplo.com',
      password: 'wrongpassword',
    });

    await component.login();

    expect(alertControllerMock.create).toHaveBeenCalledWith({
      header: 'Falha na entrada',
      message: 'E-mail ou senha incorretos.',
      buttons: ['OK'],
    });
    expect(alertElement.present).toHaveBeenCalled();
    expect(loadingElement.dismiss).toHaveBeenCalled();
  });
});
