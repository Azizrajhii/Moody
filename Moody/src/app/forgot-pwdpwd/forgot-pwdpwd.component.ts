import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http'; // Import HttpErrorResponse
import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule, FormControl } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import Swal from 'sweetalert2';
import { FUPService } from '../services/fup.service';

@Component({
  selector: 'app-forgot-pwdpwd',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './forgot-pwdpwd.component.html',
  styleUrl: './forgot-pwdpwd.component.css'
})
export class ForgotPwdpwdComponent implements OnInit {
  pwd: any;
  data: any;
  data2: any;
  ngOnInit(): void {
    this.PWDForm = new FormGroup({
      pwd: new FormControl(null, [Validators.required, Validators.pattern('[a-zA-Z0-9.]*')]),
      cpwd: new FormControl(null, [Validators.required, Validators.pattern('[a-zA-Z0-9.]*')])
    });
  }

  constructor(private http: HttpClient, private fb: FormBuilder, private router: Router, private remove_code: FUPService) { }

  PWDForm: FormGroup = new FormGroup({});

  PWD() {
    if (this.PWDForm.get('pwd')?.value === this.PWDForm.get('cpwd')?.value) {
      const email = localStorage.getItem('reset_email');
      const code = localStorage.getItem('reset_code');
      const password = this.PWDForm.get('pwd')?.value;

      if (!email || !code) {
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: "Invalid reset session. Please request a new code.",
        });
        this.router.navigate(['/forgot-pwd']);
        return;
      }

      const data = {
        email: email,
        code: code,
        password: password
      };

      this.remove_code.resetPassword(data).subscribe((res: any) => {
        if (res.result === "success") {
          Swal.fire({
            title: "Good job!",
            text: "Your password updated successfully",
            icon: "success"
          });
          this.remove_code.rpwd();
          localStorage.removeItem('reset_code');
          this.router.navigate(['/login']);
        } else {
          Swal.fire({
            icon: "error",
            title: "Oops...",
            text: res.message || "Something went wrong!",
          });
        }
      },
      (error: HttpErrorResponse) => {
        console.error("Error occurred:", error);
      });
    } else {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Confirm your password correctly!",
      });
    }
  }
}
