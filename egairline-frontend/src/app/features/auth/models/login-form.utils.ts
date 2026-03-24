import { FormControl, FormGroup, NonNullableFormBuilder, Validators } from '@angular/forms';

export interface LoginFormControls {
  email: FormControl<string>;
  password: FormControl<string>;
  rememberMe: FormControl<boolean>;
}

export type LoginFormGroup = FormGroup<LoginFormControls>;

export function createLoginForm(formBuilder: NonNullableFormBuilder): LoginFormGroup {
  return formBuilder.group({
    email: formBuilder.control('', {
      validators: [Validators.required, Validators.email]
    }),
    password: formBuilder.control('', {
      validators: [
        Validators.required,
        Validators.minLength(8),
        Validators.maxLength(100)
      ]
    }),
    rememberMe: formBuilder.control(false)
  });
}
