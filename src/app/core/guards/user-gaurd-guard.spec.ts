import { TestBed } from '@angular/core/testing';
import { CanActivateFn } from '@angular/router';

import { userGaurdGuard } from './user-gaurd-guard';

describe('userGaurdGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => userGaurdGuard(...guardParameters));

  beforeEach(() => {
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    expect(executeGuard).toBeTruthy();
  });
});
