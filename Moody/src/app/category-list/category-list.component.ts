import { Component } from '@angular/core';
import { HeaderBannerComponent } from "../header-banner/header-banner.component";
import { TrendingListComponent } from '../trending-list/trending-list.component';
import { GeneratedsongsService } from '../services/generatedsongs.service';
import { PickerComponent, PickerItem } from '../picker/picker.component';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [HeaderBannerComponent, TrendingListComponent, PickerComponent],
  templateUrl: './category-list.component.html',
  styleUrl: './category-list.component.css'
})
export class CategoryListComponent {
  categoryListTypes: PickerItem[] = [
      {
          title:"POP",
          path:"assets/CoversSrc/BlindingLights.jpg",
          background_color:"#ff3d7f",
          icon:"fa-solid fa-star"
      },
      {
          title:"K-POP",
          path:"assets/CoversSrc/PinkVenom.jpg",
          background_color:"#ae3ec9",
          icon:"fa-solid fa-heart-pulse"
      },
      {
          title:"DRILL",
          path:"assets/img/castro.jpeg",
          background_color:"#364fc7",
          icon:"fa-solid fa-city"
      },
      {
          title:"CLASSIC",
          path:"assets/img/sol-key.png",
          background_color:"#c98b1a",
          icon:"fa-solid fa-music"
      },
      {
          title:"JAZZ",
          path:"assets/img/samara.jpeg",
          background_color:"#1c7ed6",
          icon:"fa-solid fa-microphone-lines"
      },
      {
          title:"ROCK",
          path:"assets/img/pinkfloyd.jpeg",
          background_color:"#c92a2a",
          icon:"fa-solid fa-guitar"
      },
      {
          title:"HIP-HOP",
          path:"assets/ProfileImages/azouuuz.jpg",
          background_color:"#f08c00",
          icon:"fa-solid fa-headphones"
      },
      {
          title:"METAL",
          path:"assets/img/theweekend.jpeg",
          background_color:"#5f3dc4",
          icon:"fa-solid fa-skull"
      },
      {
          title:"COUNTRY",
          path:"assets/img/image4.JPG",
          background_color:"#2b8a3e",
          icon:"fa-solid fa-hat-cowboy"
      }
  ]

constructor(public categoryList:GeneratedsongsService){
}
setType(choice:string){
    this.categoryList.collectingSongType("category",choice);
}

}
