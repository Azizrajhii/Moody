import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule, FormControl } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthentificationService } from '../services/authentification.service';
import Swal from 'sweetalert2';
import { FUPService } from '../services/fup.service';
@Component({
  selector: 'app-forgot-pwdcode',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './forgot-pwdcode.component.html',
  styleUrl: './forgot-pwdcode.component.css'
})
export class ForgotPwdcodeComponent implements OnInit {

  ngOnInit(): void {
    this.CodeC = new FormGroup({
      code: new FormControl(null, [Validators.required, Validators.pattern('[0-9]*')])
    });
  }
  constructor(private http: HttpClient, private fb: FormBuilder, private router: Router, private Codeservice: FUPService) { }
  CodeC: FormGroup = new FormGroup({});

  CodeF() {
    if (this.CodeC.valid) {
      const email = localStorage.getItem('reset_email');
      const code = this.CodeC.value.code;
      if (!email) {
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: "No reset session active. Please enter your email again.",
        });
        this.router.navigate(['/forgot-pwd']);
        return;
      }

      this.Codeservice.code({ email, code }).subscribe((res: any) => {
        if (res.result === "success") {
          Swal.fire({
            title: "Good job!",
            text: "Update your password now",
            icon: "success"
          });
          localStorage.setItem('reset_code', code);
          this.router.navigate(['/forgot-pwdpwd']);
        } else {
          Swal.fire({
            icon: "error",
            title: "Oops...",
            text: res.message || "Incorrect code!",
          });
        }
      },
      (error) => {
        console.error("Error occurred:", error);
      });
    }
  }
}
