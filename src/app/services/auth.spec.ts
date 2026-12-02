import { TestBed } from '@angular/core/testing';
import { Auth as FirebaseAuth } from '@angular/fire/auth';
import { Auth } from './auth';

describe('Auth', () => {
  let service: Auth;

  beforeEach(() => {
    const firebaseAuthStub = {
      currentUser: null,
      onAuthStateChanged: () => () => undefined,
    };

    TestBed.configureTestingModule({
      providers: [{ provide: FirebaseAuth, useValue: firebaseAuthStub }],
    });
    service = TestBed.inject(Auth);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
    expect(service.user$).toBeDefined();
  });
});
