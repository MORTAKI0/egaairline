import {
  AbstractControl,
  FormControl,
  FormGroup,
  NonNullableFormBuilder,
  ValidationErrors,
  ValidatorFn,
  Validators
} from '@angular/forms';

export interface RegisterFormControls {
  email: FormControl<string>;
  password: FormControl<string>;
  confirmPassword: FormControl<string>;
}

export type RegisterFormGroup = FormGroup<RegisterFormControls>;

export function createRegisterForm(formBuilder: NonNullableFormBuilder): RegisterFormGroup {
  return formBuilder.group(
    {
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
      confirmPassword: formBuilder.control('', {
        validators: [Validators.required]
      })
    },
    {
      validators: [matchingPasswordsValidator()]
    }
  );
}

function matchingPasswordsValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;

    if (!password || !confirmPassword) {
      return null;
    }

    return password === confirmPassword ? null : { passwordMismatch: true };
  };
}
