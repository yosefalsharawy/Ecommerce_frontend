import { CanDeactivateFn } from '@angular/router';
import { ICanComponentDeactivate } from '../models/canDeactivate';

export const checkSignUpGuard: CanDeactivateFn<ICanComponentDeactivate> = (
  component,
  currentRoute,
  currentState,
  nextState,
) => {
  return component.canDeactivate ? component.canDeactivate() : true;
};
