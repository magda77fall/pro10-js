const phoneInputSelector = 'input[name="phone"]';
const phonePrefix = "+7 (";
const maxPhoneDigits = 10;

const getPhoneInput = (target) =>
  target instanceof HTMLInputElement && target.matches(phoneInputSelector)
    ? target
    : null;

const getPhoneDigits = (value) => {
  const digits = value.replace(/\D/g, "");
  const hasCountryPrefix =
    /^\s*\+7/.test(value) || (digits.length > 10 && /^[78]/.test(digits));

  return digits.slice(hasCountryPrefix ? 1 : 0, (hasCountryPrefix ? 1 : 0) + maxPhoneDigits);
};

const getDigitsBeforeCursor = (value, cursor) => {
  const digitsBeforeCursor = value.slice(0, cursor).replace(/\D/g, "").length;
  const allDigits = value.replace(/\D/g, "");
  const hasCountryPrefix =
    /^\s*\+7/.test(value) || (allDigits.length > 10 && /^[78]/.test(allDigits));

  return Math.max(0, digitsBeforeCursor - (hasCountryPrefix && digitsBeforeCursor > 0 ? 1 : 0));
};

const formatPhone = (digits) => {
  if (digits.length === 0) return "";

  let value = `${phonePrefix}${digits.slice(0, 3)}`;

  if (digits.length >= 3) value += ")";
  if (digits.length > 3) value += ` ${digits.slice(3, 6)}`;
  if (digits.length > 6) value += `-${digits.slice(6, 8)}`;
  if (digits.length > 8) value += `-${digits.slice(8, 10)}`;

  return value;
};

const getCursorPosition = (value, digitCount) => {
  if (digitCount === 0) return value.length === 0 ? 0 : phonePrefix.length;

  let currentDigit = 0;
  for (let index = phonePrefix.length; index < value.length; index += 1) {
    if (/\d/.test(value[index])) currentDigit += 1;
    if (currentDigit === digitCount) return index + 1;
  }

  return value.length;
};

const updatePhoneInput = (input) => {
  const cursor = input.selectionStart ?? input.value.length;
  const digitCountBeforeCursor = getDigitsBeforeCursor(input.value, cursor);
  const digits = getPhoneDigits(input.value);

  input.value = formatPhone(digits);
  const nextCursor = getCursorPosition(
    input.value,
    Math.min(digitCountBeforeCursor, digits.length),
  );
  input.setSelectionRange(nextCursor, nextCursor);
};

const initializePhoneMask = () => {
  document.addEventListener("beforeinput", (event) => {
    const input = getPhoneInput(event.target);
    if (
      input &&
      event.inputType?.startsWith("insert") &&
      event.data !== null &&
      /\D/.test(event.data)
    ) {
      event.preventDefault();
    }
  });

  document.addEventListener("input", (event) => {
    const input = getPhoneInput(event.target);
    if (input) updatePhoneInput(input);
  });

  document.addEventListener("paste", (event) => {
    const input = getPhoneInput(event.target);
    if (!input) return;

    const pastedText = event.clipboardData?.getData("text") ?? "";
    event.preventDefault();
    if (!/^[\d+()\s-]*$/.test(pastedText)) return;

    const selectionStart = input.selectionStart ?? input.value.length;
    const selectionEnd = input.selectionEnd ?? selectionStart;
    const currentDigits = getPhoneDigits(input.value);
    const startDigit = getDigitsBeforeCursor(input.value, selectionStart);
    const endDigit = getDigitsBeforeCursor(input.value, selectionEnd);
    const pastedDigits = getPhoneDigits(pastedText);
    const digits = (
      currentDigits.slice(0, startDigit) +
      pastedDigits +
      currentDigits.slice(endDigit)
    ).slice(0, maxPhoneDigits);

    input.value = formatPhone(digits);
    const cursor = getCursorPosition(
      input.value,
      Math.min(startDigit + pastedDigits.length, digits.length),
    );
    input.setSelectionRange(cursor, cursor);
  });
};

export default initializePhoneMask;
