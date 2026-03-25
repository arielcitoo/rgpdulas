import { Directive, TemplateRef, ViewContainerRef, Input, Renderer2, ElementRef } from '@angular/core';

@Directive({
  selector: '[cnsValidator]'
})
export class ValidatorColorDirective {

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) { }

  @Input() set cnsValidator(estado: boolean) {    
    if (estado) {
      this.renderer.addClass(this.el.nativeElement, 'cnsValidator');      
    } else {
      this.renderer.removeClass(this.el.nativeElement, 'cnsValidator');
    }
  }

}
