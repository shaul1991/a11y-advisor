import assert from 'node:assert/strict';
import test from 'node:test';
import { auditHtml } from '../src/core/html-audit.mjs';
import { generateVpatMarkdown, generateKwcagChecklistHtml } from '../src/core/compliance-reports.mjs';

function selectors(html, ruleId) {
  return auditHtml(html).findings.filter(finding => finding.ruleId === ruleId).map(finding => finding.selector);
}

test('aria-labelledby uses named existing targets, including hidden and forward references', () => {
  const html = `
    <button id="broken" aria-labelledby="absent"></button>
    <button id="empty" aria-labelledby="blank"></button>
    <button aria-labelledby="absent">Save</button>
    <button aria-labelledby="absent" aria-label="Save"></button>
    <button aria-labelledby="absent title"></button>
    <span id="blank"> </span><div hidden id="title"><span>Save changes</span></div>
    <a href="/cart" aria-labelledby="absent"></a>
    <a href="/order" aria-labelledby="title"></a>`;
  assert.deepEqual(selectors(html, 'button-name'), ['button#broken', 'button#empty']);
  assert.deepEqual(selectors(html, 'link-name'), ['a[href="/cart"]']);
});

test('native labels are associated by element identity and usable text', () => {
  assert.equal(selectors('<label>Name<input></label><input>', 'form-label').length, 1);
  assert.equal(selectors('<label>Name<input><input></label>', 'form-label').length, 1);
  const html = `
    <label for="real">Email<input id="wrong"></label><input id="real">
    <input id="blank"><label for="blank"> </label>
    <label><textarea id="value">Entered text</textarea></label>
    <label><input type="hidden"><img alt="Receipt address"><input id="wrapped"></label>
    <label for="ok">Your name</label><input id="ok" aria-labelledby="missing">`;
  assert.deepEqual(selectors(html, 'form-label'), ['input#wrong', 'input#blank', 'textarea#value']);
});

test('duplicate IDs are checked on HTML ID attributes only', () => {
  const html = `<div data-id="row" title='id="row"'></div><div data-id='row'></div>
    <p>id="row" id="row"</p><img id=real alt=""><b id="real"></b>`;
  assert.deepEqual(selectors(html, 'duplicate-id'), ['#real']);
});

test('compliance worksheets keep rule execution, findings, and conformance distinct', () => {
  const staticResult = auditHtml('<button aria-labelledby="absent"></button>');
  const vpat = generateVpatMarkdown(staticResult);
  assert.match(vpat, /4\.1\.2 Name, Role, Value[^\n]*Pending manual evaluation[^\n]*button-name \(1\)/);
  assert.match(vpat, /2\.4\.2 Page Titled[^\n]*No execution evidence: document-title/);
  assert.match(vpat, /2\.4\.7 Focus Visible[^\n]*No execution evidence: focus-outline-removed/);
  const browserResult = { ...staticResult, mode: 'browser-live', checkedRuleIds: ['color-contrast'], findings: [] };
  const browserReport = generateVpatMarkdown(browserResult);
  assert.match(browserReport, /1\.4\.3 Contrast[^\n]*No findings from the recorded checks: color-contrast/);
  assert.match(browserReport, /2\.4\.7 Focus Visible[^\n]*No execution evidence: focus-outline-removed/);
  assert.doesNotMatch(browserReport, /\| (?:Supports|Does Not Support|Partially Supports)\b/);

  const legacy = { ...staticResult, findings: [] };
  delete legacy.checkedRuleIds;
  assert.match(generateVpatMarkdown(legacy), /2\.4\.2 Page Titled[^\n]*No execution evidence/);
  const checklist = generateKwcagChecklistHtml(browserResult);
  assert.match(checklist, /실행 근거가 없는 규칙: tabindex-positive, focus-outline-removed, dialog-accessible/);
  assert.match(checklist, /실행한 규칙: color-contrast/);
  assert.doesNotMatch(checklist, /자동 통과|미준수 검출/);
});
