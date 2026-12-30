import { Component } from '@angular/core';
import { HeaderBannerComponent } from "../header-banner/header-banner.component";
import { TrendingListComponent } from '../trending-list/trending-list.component';
import { GeneratedsongsService } from '../services/generatedsongs.service';
import { PickerComponent, PickerItem } from '../picker/picker.component';

@Component({
  selector: 'app-activity-list',
  standalone: true,
  imports: [HeaderBannerComponent, TrendingListComponent, PickerComponent],
  templateUrl: './activity-list.component.html',
  styleUrl: './activity-list.component.css'
})
export class ActivityListComponent {
  activityListTypes: PickerItem[] = [
      {
          title:"STUDYING",
          path:"assets/img/header-banner.png",
          background_color:"#0ca678",
          icon:"fa-solid fa-graduation-cap"
      },
      {
          title:"DANCING",
          path:"assets/img/image5.JPG",
          background_color:"#e64980",
          icon:"fa-solid fa-compact-disc"
      },
      {
          title:"TRAINING",
          path:"assets/img/ala.jpeg",
          background_color:"#e03131",
          icon:"fa-solid fa-dumbbell"
      },
      {
          title:"DRIVING",
          path:"assets/img/image2.jpg",
          background_color:"#1c7ed6",
          icon:"fa-solid fa-car-side"
      },
      {
          title:"WALKING",
          path:"assets/img/image9.JPG",
          background_color:"#f59f00",
          icon:"fa-solid fa-person-walking"
      },
      {
          title:"CHILLING",
          path:"assets/ProfileImages/billieeilish.jpg",
          background_color:"#7048e8",
          icon:"fa-solid fa-couch"
      },
      {
          title:"PLAYING",
          path:"assets/CoversSrc/ShutDown.jpg",
          background_color:"#f76707",
          icon:"fa-solid fa-gamepad"
      },
      {
          title:"READING",
          path:"assets/img/image6.JPG",
          background_color:"#c2255c",
          icon:"fa-solid fa-book-open"
      },
      {
          title:"PAINTING",
          path:"assets/CoversSrc/Locket.jpeg",
          background_color:"#9c36b5",
          icon:"fa-solid fa-palette"
      }
  ]

constructor(public activityList:GeneratedsongsService){
}
setType(choice:string){
    this.activityList.collectingSongType("activity",choice);
}

}
