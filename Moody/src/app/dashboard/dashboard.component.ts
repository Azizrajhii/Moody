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
        icon: "fa-solid fa-user-plus",
        cardColor: "linear-gradient(135deg, #1c7ed6, #8b5cf6)",
        buttonColor: "#2980b9",
        link: "/dashboard"
      },
      {
        number: this.totalArtists,
        about: "Total Artists",
        icon: "fa-solid fa-palette",
        cardColor: "linear-gradient(135deg, #ff8a3d, #f59f00)",
        buttonColor: "#f39c12",
        link: "/dashboard"
      },
      {
        number: this.totalSongs,
        about: "Total Songs",
        icon: "fa-solid fa-music",
        cardColor: "linear-gradient(135deg, #ff3d7f, #ff8a3d)",
        buttonColor: "#c23616",
        link: "/adminArtist"
      },
      {
        number: 7, // Static or we could count general reviews if desired
        about: "Users avis",
        icon: "fa-solid fa-comment",
        cardColor: "linear-gradient(135deg, #0ca678, #2ee6d6)",
        buttonColor: "#27ae60",
        link: "/avis"
      },
      {
        number: 5,
        about: "Moody Pages ",
        icon: "fa-solid fa-screwdriver-wrench",
        cardColor: "linear-gradient(135deg, #8b5cf6, #ff3d7f)",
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
