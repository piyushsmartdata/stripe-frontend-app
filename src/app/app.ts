import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Payment } from './payment/payment';

@Component({
  selector: 'app-root',
  imports: [ Payment],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('Project');
}
