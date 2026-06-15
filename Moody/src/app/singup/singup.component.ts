import { NgIf } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthentificationService } from '../services/authentification.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-singup',
  standalone: true,
  imports: [RouterLink, ReactiveFormsModule, NgIf],
  templateUrl: './singup.component.html',
  styleUrl: './singup.component.css'
})
export class SingupComponent implements OnInit {
  signup: FormGroup = new FormGroup({});

  constructor(private authService: AuthentificationService, private router: Router) {}

  ngOnInit(): void {
    this.signup = new FormGroup({
      username: new FormControl(null, [Validators.required, Validators.pattern('[a-zA-Z0-9]*')]),
      name: new FormControl(null, [Validators.required, Validators.pattern('[a-zA-Z]*')]),
      lastname: new FormControl(null, [Validators.required, Validators.pattern('[a-zA-Z]*')]),
      email: new FormControl(null, [Validators.required, Validators.email]),
      pwd: new FormControl(null, [Validators.required, Validators.minLength(6), Validators.pattern('[a-zA-Z0-9.]*')]),
      gender: new FormControl(null, Validators.required),
    });
  }

  signUp() {
    if (this.signup.valid) {
      const formValue = this.signup.value;
      const data = {
        name: formValue.name + ' ' + formValue.lastname,
        email: formValue.email,
        password: formValue.pwd
      };
      
      this.authService.register(data).subscribe({
        next: (res: any) => {
          if (res.result === "success") {
            Swal.fire({
              title: "Good job!",
              text: "Thank you for joining us",
              icon: "success"
            });
            this.router.navigate(['/login']);
          } else {
            Swal.fire({
              icon: "error",
              title: "Oops...",
              text: res.message || "Something went wrong!",
            });
          }
        },
        error: (err: any) => {
          Swal.fire({
            icon: "error",
            title: "Oops...",
            text: err.error?.message || "Registration failed. Email might be already in use.",
          });
        }
      });
    } else {
      console.log("error");
    }
  }
}
