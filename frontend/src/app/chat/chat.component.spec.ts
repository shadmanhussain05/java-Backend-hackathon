import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ChatComponent } from './chat.component';
import { replyTo } from './chat-replies';

describe('FAQ assistant', () => {
  for (const [question, path] of [['Finacle support?', '/finacle'], ['Any jobs?', '/careers'], ['MySQL support', '/cloud'], ['Windows servers', '/managed'], ['Application support', '/apps'], ['About your company', '/about'], ['Banking services', '/banking']]) {
    it(`links ${question} to ${path}`, () => expect(replyTo(question).path).toBe(path));
  }
  it('does not invent pricing', () => expect(replyTo('What is the price?').text).toContain('cannot confirm'));
  it('admits unknown answers', () => expect(replyTo('Who won the football match?').text).toContain('do not have a verified answer'));
  it('warns against sharing credentials', () => expect(replyTo('Here is my password').text).toContain('do not share'));
  it('does not claim chat creates enquiries', () => expect(replyTo('Contact team').text).toContain('does not submit an enquiry'));

  beforeEach(() => TestBed.configureTestingModule({ imports: [ChatComponent], providers: [provideRouter([])] }));

  it('opens and closes using Escape', () => {
    const fixture = TestBed.createComponent(ChatComponent);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.chat-launcher').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="log"]')).not.toBeNull();
    fixture.nativeElement.querySelector('.chat-panel').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.open).toBeFalse();
  });
  for (const question of ['What services do you offer?', 'What is the capital of France?', 'नमस्ते']) {
    it(`responds to typed input: ${question}`, fakeAsync(() => {
      const fixture = TestBed.createComponent(ChatComponent);
      fixture.componentInstance.open = true;
      fixture.detectChanges(); tick();
      const input: HTMLInputElement = fixture.nativeElement.querySelector('#chat-question');
      input.value = question;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      fixture.detectChanges(); tick();
      const send: HTMLButtonElement = fixture.nativeElement.querySelector('button[type="submit"]');
      expect(send.disabled).toBeFalse();
      send.click();
      fixture.detectChanges(); tick(); fixture.detectChanges();
      expect(fixture.componentInstance.messages.length).toBe(3);
      const replies = fixture.nativeElement.querySelectorAll('.bubble:not(.visitor)');
      expect(replies.length).toBe(2);
      expect(replies[1].querySelector('p').textContent.trim().length).toBeGreaterThan(0);
    }));
  }
  it('ignores blank input and renders user text safely', fakeAsync(() => {
    const fixture = TestBed.createComponent(ChatComponent);
    const component = fixture.componentInstance;
    component.open = true;
    fixture.detectChanges();
    component.draft = '   '; component.send();
    expect(component.messages.length).toBe(1);
    component.draft = '<img src=x onerror=alert(1)>'; component.send();
    tick(); fixture.detectChanges();
    expect(component.messages.length).toBe(3);
    expect(fixture.nativeElement.querySelector('.visitor img')).toBeNull();
    expect(fixture.nativeElement.querySelector('.visitor').textContent).toContain('<img');
    expect(component.draft).toBe('');
  }));
});
