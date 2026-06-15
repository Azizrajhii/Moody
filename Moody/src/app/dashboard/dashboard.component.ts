import { NgFor, NgStyle } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AdminArtistService } from '../services/admin-artist.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [NgFor, NgStyle, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  totalUsers = 0;
  totalArtists = 0;
  totalSongs = 0;

  adminlinks: any[] = [];

  constructor(private adminService: AdminArtistService, private router: Router) {}

  ngOnInit() {
    this.loadStats();
  }

  loadStats() {
    this.adminService.listUsers().subscribe({
      next: (users: any[]) => {
        this.totalUsers = users.length;
        this.updateLinks();
      },
      error: () => this.updateLinks()
    });

    this.adminService.list().subscribe({
      next: (artists: any[]) => {
        this.totalArtists = artists.length;
        this.updateLinks();
      },
      error: () => this.updateLinks()
    });

    this.adminService.listSongs().subscribe({
      next: (songs: any[]) => {
        this.totalSongs = songs.length;
        this.updateLinks();
      },
      error: () => this.updateLinks()
    });
  }

  updateLinks() {
    this.adminlinks = [
      {
        number: this.totalUsers,
        about: "Total Users",
        icon: "fa-solid fa-user-plus p-2",
        cardColor: "#3498db",
        buttonColor: "#2980b9",
        link: "/dashboard"
      },
      {
        number: this.totalArtists,
        about: "Total Artists",
        icon: "fa-solid fa-palette p-2",
        cardColor: "#f1c40f",
        buttonColor: "#f39c12",
        link: "/dashboard"
      },
      {
        number: this.totalSongs,
        about: "Total Songs",
        icon: "fa-solid fa-music p-2",
        cardColor: "#e84118",
        buttonColor: "#c23616",
        link: "/adminArtist"
      },
      {
        number: 7, // Static or we could count general reviews if desired
        about: "Users avis",
        icon: "fa-solid fa-comment p-2",
        cardColor: "#2ecc71",
        buttonColor: "#27ae60",
        link: "/avis"
      },
      {
        number: 5,
        about: "Moody Pages ",
        icon: "fa-solid fa-screwdriver-wrench p-2",
        cardColor: "#e056fd",
        buttonColor: "#be2edd",
        link: "/"
      }
    ];
  }

  redirectTo(url: string) {
    if (url.startsWith('/')) {
      this.router.navigate([url]);
    } else {
      window.location.href = url;
    }
  }
}
