import { NgClass } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports : [NgClass],
  templateUrl: './loader.component.html',
})
export class LoaderComponent {
  @Input() label = 'Loading, please wait...';
  @Input() wrapperClass = '';
}
