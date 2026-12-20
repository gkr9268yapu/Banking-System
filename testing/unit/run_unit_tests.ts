/**
 * GKR Bank - unit tests for the pure logic in /lib (no database needed).
 *
 * How to run (from the project root):
 *   npx tsx testing/unit/run_unit_tests.ts
 *
 * Each test calls one function with a known input and compares the real output
 * with the expected output. The results are printed and also written to
 * testing/unit/unit_results.json, which feeds the Excel test matrix.
 */
import { writeFileSync } from "node:fs";
import bcrypt from "bcryptjs";
import { SignJWT } from "jose";
import { parseAmount, hasEnough, formatMoneyString, moneySign } from "../../lib/money";
import {
  isValidEmail,
  isValidAccountNumber,
  isValidPasswordLength,
  parseLoginInput,
  parseTransferInput,
  parseCreateCustomerInput,
  parseCashInput,
} from "../../lib/validators";
import { parseQrPayload, parseQrPayInput } from "../../lib/qrValidators";
import { parsePasswordChange } from "../../lib/passwordValidators";
import { parseResetPassword } from "../../lib/adminPasswordValidators";
import { actionsFor, isActionName } from "../../lib/customerActions";
import { getLockSeconds, recordFailure, clearFailures } from "../../lib/rateLimit";
import { signSession, verifySession, homeFor } from "../../lib/jwt";
import { getInitials, getNiceTicks, getCountTicks, formatAxisK } from "../../lib/format";

const SECRET = "0123456789abcdef0123456789abcdef0123456789abcdef";
process.env.JWT_SECRET = SECRET;

type Case = {
  id: string;
  file: string;
  objective: string;
  technique: string;
  input: string;
  expected: unknown;
  run: () => unknown | Promise<unknown>;
};

const ok = (value: unknown) => ({ ok: true, value });
const fail = (error: string) => ({ ok: false, error });
const token32 = "a".repeat(32);
const pw = "Test1234!";

const cases: Case[] = [
  // ---------- lib/money.ts ----------
  { id: "UT-01", file: "lib/money.ts", objective: "A whole-number amount is turned into text with 2 decimals", technique: "Equivalence partitioning (valid)", input: 'parseAmount("250")', expected: "250.00", run: () => parseAmount("250") },
  { id: "UT-02", file: "lib/money.ts", objective: "One decimal is padded to 2 decimals", technique: "Equivalence partitioning (valid)", input: 'parseAmount("250.5")', expected: "250.50", run: () => parseAmount("250.5") },
  { id: "UT-03", file: "lib/money.ts", objective: "Leading zeros are removed", technique: "Boundary value analysis", input: 'parseAmount("0007.5")', expected: "7.50", run: () => parseAmount("0007.5") },
  { id: "UT-04", file: "lib/money.ts", objective: "Zero is refused (amount must be above 0)", technique: "Boundary value analysis", input: 'parseAmount("0") and parseAmount("0.00")', expected: [null, null], run: () => [parseAmount("0"), parseAmount("0.00")] },
  { id: "UT-05", file: "lib/money.ts", objective: "The smallest valid amount, one cent, is accepted", technique: "Boundary value analysis", input: 'parseAmount("0.01")', expected: "0.01", run: () => parseAmount("0.01") },
  { id: "UT-06", file: "lib/money.ts", objective: "A negative amount is refused", technique: "Equivalence partitioning (invalid)", input: 'parseAmount("-5")', expected: null, run: () => parseAmount("-5") },
  { id: "UT-07", file: "lib/money.ts", objective: "More than 2 decimals is refused (no rounding of money)", technique: "Boundary value analysis", input: 'parseAmount("2.505")', expected: null, run: () => parseAmount("2.505") },
  { id: "UT-08", file: "lib/money.ts", objective: "Letters, empty text and scientific notation are refused", technique: "Error guessing", input: 'parseAmount("abc"), parseAmount(""), parseAmount("1e3")', expected: [null, null, null], run: () => [parseAmount("abc"), parseAmount(""), parseAmount("1e3")] },
  { id: "UT-09", file: "lib/money.ts", objective: "13 digits is the largest accepted whole part, 14 digits is refused", technique: "Boundary value analysis", input: 'parseAmount("1234567890123") and parseAmount("12345678901234")', expected: ["1234567890123.00", null], run: () => [parseAmount("1234567890123"), parseAmount("12345678901234")] },
  { id: "UT-10", file: "lib/money.ts", objective: "Balance equal to the amount is enough; one cent less is not", technique: "Boundary value analysis", input: 'hasEnough("100.00","100.00"), hasEnough("99.99","100.00")', expected: [true, false], run: () => [hasEnough("100.00", "100.00"), hasEnough("99.99", "100.00")] },
  { id: "UT-11", file: "lib/money.ts", objective: "Money text is shown with currency symbol, commas and 2 decimals", technique: "Equivalence partitioning (valid)", input: 'formatMoneyString("5000.00"), formatMoneyString("-250.5"), formatMoneyString("1185", {showPlus:true})', expected: ["$5,000.00", "-$250.50", "+$1,185.00"], run: () => [formatMoneyString("5000.00"), formatMoneyString("-250.5"), formatMoneyString("1185", { showPlus: true })] },
  { id: "UT-12", file: "lib/money.ts", objective: "moneySign classifies positive, negative and zero, and rejects bad text", technique: "Equivalence partitioning", input: 'moneySign("5.00"), moneySign("-1"), moneySign("0.00"), moneySign("x")', expected: ["positive", "negative", "zero", "throws"], run: () => { let bad = "no error"; try { moneySign("x"); } catch { bad = "throws"; } return [moneySign("5.00"), moneySign("-1"), moneySign("0.00"), bad]; } },

  // ---------- lib/validators.ts ----------
  { id: "UT-13", file: "lib/validators.ts", objective: "Email format check accepts a normal email and refuses broken ones", technique: "Equivalence partitioning", input: 'isValidEmail("ram@bank.test"), isValidEmail("ram@bank"), isValidEmail("ram bank@x.com")', expected: [true, false, false], run: () => [isValidEmail("ram@bank.test"), isValidEmail("ram@bank"), isValidEmail("ram bank@x.com")] },
  { id: "UT-14", file: "lib/validators.ts", objective: "Account number must be exactly 10 digits", technique: "Boundary value analysis", input: '"1000000001", "123456789", "12345678901", "10000000a1"', expected: [true, false, false, false], run: () => ["1000000001", "123456789", "12345678901", "10000000a1"].map(isValidAccountNumber) },
  { id: "UT-15", file: "lib/validators.ts", objective: "Password length is limited to 72 bytes (the bcrypt limit), counted in bytes not letters", technique: "Boundary value analysis", input: 'lengths: "" , 72 x "a", 73 x "a", 37 x "é" (74 bytes)', expected: [false, true, false, false], run: () => ["", "a".repeat(72), "a".repeat(73), "é".repeat(37)].map(isValidPasswordLength) },
  { id: "UT-16", file: "lib/validators.ts", objective: "Login input: email is trimmed and lower-cased", technique: "Equivalence partitioning (valid)", input: 'parseLoginInput({email:"  Ram@Bank.TEST ", password:"Test1234!"})', expected: ok({ email: "ram@bank.test", password: pw }), run: () => parseLoginInput({ email: "  Ram@Bank.TEST ", password: pw }) },
  { id: "UT-17", file: "lib/validators.ts", objective: "Login input with non-text values or a bad email is refused", technique: "Error guessing", input: 'password = 12345, email = {}, email "nope"', expected: [fail("Please enter a valid email and password."), fail("Please enter a valid email and password."), fail("Please enter a valid email and password.")], run: () => [parseLoginInput({ email: "a@b.co", password: 12345 }), parseLoginInput({ email: {}, password: pw }), parseLoginInput({ email: "nope", password: pw })] },
  { id: "UT-18", file: "lib/validators.ts", objective: "A valid transfer request is cleaned (amount text, note trimmed)", technique: "Equivalence partitioning (valid)", input: '{toAccountNumber:"1000000002", amount:"25.5", note:"  lunch ", password}', expected: ok({ toAccountNumber: "1000000002", amount: "25.50", note: "lunch", password: pw }), run: () => parseTransferInput({ toAccountNumber: "1000000002", amount: "25.5", note: "  lunch ", password: pw }) },
  { id: "UT-19", file: "lib/validators.ts", objective: "Transfer: bad account, bad amount, number instead of text, long note and missing password are each refused", technique: "Error guessing", input: 'account "123"; amount "0"; amount 5 (number); note 256 chars; no password', expected: ["Enter a valid 10 digit account number.", "Enter an amount above 0 with at most 2 decimals.", "Enter an amount above 0 with at most 2 decimals.", "The note can be at most 255 characters.", "Enter your password to confirm the transfer."], run: () => { const base = { toAccountNumber: "1000000002", amount: "5", note: "", password: pw }; const e = (o: object) => { const r = parseTransferInput({ ...base, ...o }); return r.ok ? "accepted" : r.error; }; return [e({ toAccountNumber: "123" }), e({ amount: "0" }), e({ amount: 5 }), e({ note: "x".repeat(256) }), e({ password: undefined })]; } },
  { id: "UT-20", file: "lib/validators.ts", objective: "The note may be empty (stored as null) and 255 characters is the largest accepted note", technique: "Boundary value analysis", input: 'note "" and note of 255 characters', expected: [null, 255], run: () => { const a = parseTransferInput({ toAccountNumber: "1000000002", amount: "5", note: "", password: pw }); const b = parseTransferInput({ toAccountNumber: "1000000002", amount: "5", note: "x".repeat(255), password: pw }); return [a.ok ? a.value.note : "error", b.ok ? (b.value.note ?? "").length : "error"]; } },
  { id: "UT-21", file: "lib/validators.ts", objective: "Create-customer form: valid data is accepted and cleaned", technique: "Equivalence partitioning (valid)", input: '{fullName:" Ayesha Rai ", email:"AYESHA@bank.test", phone:"+977 98-1234", password:"Secret123"}', expected: ok({ fullName: "Ayesha Rai", email: "ayesha@bank.test", phone: "+977 98-1234", password: "Secret123" }), run: () => parseCreateCustomerInput({ fullName: " Ayesha Rai ", email: "AYESHA@bank.test", phone: "+977 98-1234", password: "Secret123" }) },
  { id: "UT-22", file: "lib/validators.ts", objective: "Create-customer form: 1-letter name, bad email, 7-character password and bad phone are refused", technique: "Boundary value analysis", input: 'name "A"; email "x"; password "1234567"; phone "ab"', expected: ["Enter the full name (2 to 100 characters).", "Enter a valid email address.", "The password must be 8 to 72 characters.", "Enter a valid phone number (5 to 20 digits)."], run: () => { const base = { fullName: "Ayesha", email: "a@b.co", phone: "", password: "Secret123" }; const e = (o: object) => { const r = parseCreateCustomerInput({ ...base, ...o }); return r.ok ? "accepted" : r.error; }; return [e({ fullName: "A" }), e({ email: "x" }), e({ password: "1234567" }), e({ phone: "ab" })]; } },
  { id: "UT-23", file: "lib/validators.ts", objective: "Cash input: customer id as digit text is accepted; unknown type, id 0 and bad amount are refused", technique: "Equivalence partitioning", input: '{userId:"7", type:"DEPOSIT", amount:"100"}; type "GIFT"; userId 0; amount "-1"', expected: [ok({ userId: 7, kind: "DEPOSIT", amount: "100.00", note: null }), "Choose deposit or withdraw.", "Choose a customer.", "Enter an amount above 0 with at most 2 decimals."], run: () => { const e = (o: object) => { const r = parseCashInput({ userId: 7, type: "DEPOSIT", amount: "100", ...o }); return r.ok ? r : r.error; }; return [parseCashInput({ userId: "7", type: "DEPOSIT", amount: "100" }), e({ type: "GIFT" }), e({ userId: 0 }), e({ amount: "-1" })]; } },

  // ---------- lib/qrValidators.ts ----------
  { id: "UT-24", file: "lib/qrValidators.ts", objective: "A scanned QR text BANKPAY:<token> gives back the token", technique: "Equivalence partitioning (valid)", input: '"BANKPAY:" + 32 x "a"', expected: ok(token32), run: () => parseQrPayload("BANKPAY:" + token32) },
  { id: "UT-25", file: "lib/qrValidators.ts", objective: "QR text with wrong prefix, no token, bad characters, 65-character token or a number is refused", technique: "Error guessing", input: '"PAY:abc12345", "BANKPAY:", "BANKPAY:\' OR 1=1 --", "BANKPAY:" + 65 x "a", 12345', expected: [false, false, false, false, false], run: () => ["PAY:abc12345", "BANKPAY:", "BANKPAY:' OR 1=1 --", "BANKPAY:" + "a".repeat(65), 12345].map((v) => parseQrPayload(v).ok) },
  { id: "UT-26", file: "lib/qrValidators.ts", objective: "A valid QR payment body is cleaned and never contains an account number field", technique: "Equivalence partitioning (valid)", input: '{payload:"BANKPAY:"+32a, amount:"12.5", note:"", password, toAccountNumber:"1000000003"}', expected: ok({ token: token32, amount: "12.50", note: null, password: pw }), run: () => parseQrPayInput({ payload: "BANKPAY:" + token32, amount: "12.5", note: "", password: pw, toAccountNumber: "1000000003" }) },

  // ---------- passwordValidators / adminPasswordValidators ----------
  { id: "UT-27", file: "lib/passwordValidators.ts", objective: "Change password: new password same as current, shorter than 8, or 73 characters is refused", technique: "Boundary value analysis", input: 'new = current; new "short"; new 73 x "a"', expected: ["The new password must be different from the current one.", "The new password must have at least 8 characters (72 at most).", "The new password must have at least 8 characters (72 at most)."], run: () => { const e = (n: string) => { const r = parsePasswordChange({ currentPassword: "OldPass123", newPassword: n }); return r.ok ? "accepted" : r.error; }; return [e("OldPass123"), e("short"), e("a".repeat(73))]; } },
  { id: "UT-28", file: "lib/passwordValidators.ts", objective: "Change password: a different 8-character password is accepted", technique: "Boundary value analysis", input: 'current "OldPass123", new "NewPass12" (8 characters)', expected: true, run: () => parsePasswordChange({ currentPassword: "OldPass123", newPassword: "NewPass12" }).ok },
  { id: "UT-29", file: "lib/adminPasswordValidators.ts", objective: "Admin reset: needs a new password of 8 to 72 characters and the admin's own password", technique: "Equivalence partitioning", input: 'new "short"; no admin password; both valid', expected: ["The new password must have at least 8 characters (72 at most).", "Enter your own password to confirm.", true], run: () => { const a = parseResetPassword({ newPassword: "short", adminPassword: pw }); const b = parseResetPassword({ newPassword: "NewPass123" }); const c = parseResetPassword({ newPassword: "NewPass123", adminPassword: pw }); return [a.ok ? "accepted" : a.error, b.ok ? "accepted" : b.error, c.ok]; } },

  // ---------- lib/customerActions.ts ----------
  { id: "UT-30", file: "lib/customerActions.ts", objective: "Each customer status offers only the admin actions allowed for it", technique: "State-based testing", input: 'actionsFor("ACTIVE"), ("BLOCKED"), ("DEACTIVATED"), ("DELETED")', expected: [["BLOCK_USER", "DEACTIVATE_USER", "DELETE_USER"], ["UNBLOCK_USER", "DELETE_USER"], ["BLOCK_USER", "REACTIVATE_USER", "DELETE_USER"], []], run: () => ["ACTIVE", "BLOCKED", "DEACTIVATED", "DELETED"].map(actionsFor) },
  { id: "UT-31", file: "lib/customerActions.ts", objective: "Only known action names are accepted (stops injected action text)", technique: "Error guessing", input: '"BLOCK_USER", "DROP TABLE users", "toString", 5', expected: [true, false, false, false], run: () => ["BLOCK_USER", "DROP TABLE users", "toString", 5].map(isActionName) },

  // ---------- lib/rateLimit.ts ----------
  { id: "UT-32", file: "lib/rateLimit.ts", objective: "After 5 wrong passwords the key is locked (about 15 minutes); after a success it is cleared", technique: "State-based testing", input: "recordFailure x4, then x1, then clearFailures", expected: { after4: 0, after5Locked: true, lockAtMost900: true, afterClear: 0 }, run: () => { const k = "unit-test-key"; clearFailures(k); for (let i = 0; i < 4; i++) recordFailure(k); const after4 = getLockSeconds(k); recordFailure(k); const s = getLockSeconds(k); clearFailures(k); return { after4, after5Locked: s > 0, lockAtMost900: s <= 900, afterClear: getLockSeconds(k) }; } },

  // ---------- lib/jwt.ts ----------
  { id: "UT-33", file: "lib/jwt.ts", objective: "A signed session token is verified and gives back the user id and role", technique: "Equivalence partitioning (valid)", input: 'signSession(5,"CUSTOMER") then verifySession(token)', expected: { userId: 5, role: "CUSTOMER" }, run: async () => verifySession(await signSession(5, "CUSTOMER")) },
  { id: "UT-34", file: "lib/jwt.ts", objective: "A tampered token, a missing token and a token signed with another secret are all refused", technique: "Error guessing (security)", input: "last character of the token changed; undefined; token signed with a different secret", expected: [null, null, null], run: async () => { const t = await signSession(5, "ADMIN"); const tampered = t.slice(0, -2) + (t.endsWith("AA") ? "BB" : "AA"); const other = await new SignJWT({ role: "ADMIN" }).setProtectedHeader({ alg: "HS256" }).setSubject("5").setExpirationTime("8h").sign(new TextEncoder().encode("another-secret-another-secret-another-secret-1234")); return [await verifySession(tampered), await verifySession(undefined), await verifySession(other)]; } },
  { id: "UT-35", file: "lib/jwt.ts", objective: "An expired token and a token with an unknown role are refused", technique: "Boundary value analysis (time)", input: "token that expired 1 hour ago; token with role SUPERUSER", expected: [null, null], run: async () => { const key = new TextEncoder().encode(SECRET); const past = Math.floor(Date.now() / 1000) - 3600; const expired = await new SignJWT({ role: "CUSTOMER" }).setProtectedHeader({ alg: "HS256" }).setSubject("5").setIssuedAt(past - 60).setExpirationTime(past).sign(key); const odd = await new SignJWT({ role: "SUPERUSER" }).setProtectedHeader({ alg: "HS256" }).setSubject("5").setExpirationTime("1h").sign(key); return [await verifySession(expired), await verifySession(odd)]; } },
  { id: "UT-36", file: "lib/jwt.ts", objective: "Signing refuses to run when JWT_SECRET is shorter than 32 characters", technique: "Error guessing (configuration)", input: 'JWT_SECRET = "short"', expected: "throws", run: async () => { process.env.JWT_SECRET = "short"; let r = "no error"; try { await signSession(1, "ADMIN"); } catch { r = "throws"; } process.env.JWT_SECRET = SECRET; return r; } },
  { id: "UT-37", file: "lib/jwt.ts", objective: "Each role lands on its own home page after login", technique: "Equivalence partitioning", input: 'homeFor("ADMIN"), homeFor("CUSTOMER")', expected: ["/admin/dashboard", "/dashboard"], run: () => [homeFor("ADMIN"), homeFor("CUSTOMER")] },

  // ---------- password hashing (bcryptjs) ----------
  { id: "UT-38", file: "bcryptjs (used in lib/auth.ts)", objective: "A password is stored as a bcrypt hash, never as plain text; the right password matches and a wrong one does not", technique: "Equivalence partitioning (security)", input: 'bcrypt.hash("Test1234!", 10); compare with right and wrong password', expected: { startsWith2: true, differsFromPassword: true, rightMatches: true, wrongMatches: false }, run: async () => { const h = await bcrypt.hash(pw, 10); return { startsWith2: h.startsWith("$2"), differsFromPassword: h !== pw, rightMatches: await bcrypt.compare(pw, h), wrongMatches: await bcrypt.compare("Wrong1234!", h) }; } },

  // ---------- lib/format.ts ----------
  { id: "UT-39", file: "lib/format.ts", objective: "Avatar initials: two names, one name and blank", technique: "Equivalence partitioning", input: 'getInitials("Ayesha Rai"), ("Madonna"), ("   ")', expected: ["AR", "M", "?"], run: () => [getInitials("Ayesha Rai"), getInitials("Madonna"), getInitials("   ")] },
  { id: "UT-40", file: "lib/format.ts", objective: "Chart axis values are tidy: empty data, 3200 and a counts chart", technique: "Boundary value analysis", input: "getNiceTicks(0), getNiceTicks(3200), getCountTicks(0), getCountTicks(7), formatAxisK(1500)", expected: [[0, 250, 500, 750, 1000], [0, 1000, 2000, 3000, 4000], [0, 1], [0, 2, 4, 6, 8], "1.5K"], run: () => [getNiceTicks(0), getNiceTicks(3200), getCountTicks(0), getCountTicks(7), formatAxisK(1500)] },
];

async function main() {
  const rows = [];
  let passed = 0;
  for (const c of cases) {
    let actual: unknown;
    try {
      actual = await c.run();
    } catch (e) {
      actual = `ERROR: ${(e as Error).message}`;
    }
    const pass = JSON.stringify(actual) === JSON.stringify(c.expected);
    if (pass) passed++;
    rows.push({ id: c.id, file: c.file, objective: c.objective, technique: c.technique, input: c.input, expected: JSON.stringify(c.expected), actual: JSON.stringify(actual), status: pass ? "Pass" : "Fail" });
    console.log(`${pass ? "PASS" : "FAIL"}  ${c.id}  ${c.objective}`);
    if (!pass) console.log(`      expected ${JSON.stringify(c.expected)}\n      actual   ${JSON.stringify(actual)}`);
  }
  writeFileSync(new URL("./unit_results.json", import.meta.url), JSON.stringify({ ranAt: new Date().toISOString(), total: cases.length, passed, rows }, null, 2));
  console.log(`\n${passed} of ${cases.length} unit tests passed`);
  process.exit(passed === cases.length ? 0 : 1);
}
main();
