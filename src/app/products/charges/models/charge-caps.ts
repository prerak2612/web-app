/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { UntypedFormGroup } from '@angular/forms';

type ChargeCapOperation = 'create' | 'edit';

export function supportsChargeCaps(form: UntypedFormGroup, operation: ChargeCapOperation): boolean {
  const { chargeAppliesTo, chargeCalculationType, chargeTimeType } = form.controls;
  switch (chargeAppliesTo.value) {
    case 1:
      // Fineract accepts disbursement caps on creation but ignores them on update.
      return chargeCalculationType.value === 2 || (operation === 'create' && chargeCalculationType.value === 5);
    case 2:
      return chargeCalculationType.value === 2 && [
          5,
          16
        ].includes(chargeTimeType.value);
    case 4:
      return chargeCalculationType.value === 2 && [
          14,
          15
        ].includes(chargeTimeType.value);
    default:
      return false;
  }
}

export function resetStaleChargeCaps(
  form: UntypedFormGroup,
  operation: ChargeCapOperation,
  destroyRef: DestroyRef
): void {
  const calculationType = form.controls.chargeCalculationType;
  let previousCalculationType = calculationType.value;
  const clear = () => {
    const calculationChanged = calculationType.value !== previousCalculationType;
    previousCalculationType = calculationType.value;
    if (
      (calculationChanged || !supportsChargeCaps(form, operation)) &&
      (form.controls.minCap.value != null || form.controls.maxCap.value != null)
    ) {
      form.patchValue({ minCap: null, maxCap: null }, { emitEvent: false });
    }
  };
  clear();
  form.valueChanges.pipe(takeUntilDestroyed(destroyRef)).subscribe(clear);
}
