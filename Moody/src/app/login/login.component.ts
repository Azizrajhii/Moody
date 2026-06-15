import { NgIf } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule, ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { Router, RouterLink, NavigationEnd, Event } from '@angular/router'; // Import NavigationEnd and Event
import { AuthentificationService } from '../services/authentification.service';
import { filter } from 'rxjs/operators'; // Import filter operator

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [RouterLink, FormsModule, NgIf, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  
  ngOnInit(): void {
    this.login = new FormGroup({
      username: new FormControl(null, Validators.required),
      pwd: new FormControl(null, Validators.required)
    });
  }

  constructor(private http: HttpClient, private router: Router, private loginservice: AuthentificationService) {
    this.router.events.pipe(
      filter((event: Event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      if (event.url === '/') {
        window.location.reload(); 
      }
    });
  }

  login: FormGroup = new FormGroup({});

  logIn() {
    let user = this.login.get('username')?.value;
    let pass = this.login.get('pwd')?.value;

    // Legacy admin shortcut → Laravel admin account
    if (pass === 'admin' && user === 'admin') {
      user = 'admin@example.com';
      pass = 'password';
    } else if (pass === 'topadmin' && user === 'topadmin') {
      user = 'admin@example.com';
      pass = 'password';
    }

    if (this.login.valid) {
      this.loginservice.login({ username: user, pwd: pass }).subscribe({
        next: (res: any) => {
          if (res.token) {
            const target = res.user?.is_admin ? '/dashboard' : '/';
            this.router.navigate([target]);
          }
        },
        error: (err: any) => {
          const message = err.error?.message ?? err.message;
          const validationErrors = err.error?.errors;

          if (err.status === 422 || validationErrors) {
            this.login.get('username')?.setErrors({ incorrect: true });
            this.login.get('pwd')?.setErrors({ incorrect: true });
            return;
          }

          if (message === 'Invalid credentials' || err.status === 401) {
            this.login.get('username')?.setErrors({ incorrect: true });
            this.login.get('pwd')?.setErrors({ incorrect: true });
          }
        }
      });
    }
  }
}
