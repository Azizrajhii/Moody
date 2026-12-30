import { Component, HostListener, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthentificationService } from '../services/authentification.service';
import { Observable } from 'rxjs';
import { CommonModule, NgIf } from '@angular/common';
import { PROFILService } from '../services/profil.service';


@Component({
  selector: 'app-nav-bar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, NgIf, CommonModule],
  templateUrl: './nav-bar.component.html',
  styleUrl: './nav-bar.component.css'
})
export class NavBarComponent implements OnInit {

  //Declarations
  username: string | undefined;
  loggedin : Observable<boolean> | undefined;
  profileData: any;
  //constructor
  constructor(private loginservice:AuthentificationService,private router:Router,private ProfileS: PROFILService){}

  //--------------
  ngOnInit(): void {
    this.loggedin = this.loginservice.loggedIn;

    this.loginservice.isLoggedIn().subscribe(isLoggedIn => {
      if (isLoggedIn) {
        this.username = this.loginservice.username;
        this.ProfileS.profiledata().subscribe(result => {
          this.profileData = result?.data ?? {};
        });
      }
    });
  }

  isUserMenuOpen: boolean = false;
  scrolled = false;

  @HostListener('window:scroll')
  onWindowScroll() {
    this.scrolled = window.scrollY > 24;
  }

  toggleUserMenu() {
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }

  logout() {
    this.loginservice.logout().subscribe({
      next: () => this.router.navigate(['/']),
      error: () => {
        this.loginservice.clearSession();
        this.router.navigate(['/']);
      }
    });
  }

  pdp(){

  }

}

