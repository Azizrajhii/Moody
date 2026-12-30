import { Component } from '@angular/core';
import { HeaderBannerComponent } from "../header-banner/header-banner.component";
import { TrendingListComponent } from '../trending-list/trending-list.component';
import { GeneratedsongsService } from '../services/generatedsongs.service';
import { PickerComponent, PickerItem } from '../picker/picker.component';

@Component({
  selector: 'app-thempo-list',
  standalone: true,
  imports: [HeaderBannerComponent, TrendingListComponent, PickerComponent],
  templateUrl: './tempo-list.component.html',
  styleUrl: './tempo-list.component.css'
})
export class ThempoListComponent {
  tempoListTypes: PickerItem[] = [
      {
          title:"FAST",
          path:"assets/img/image3.JPG",
          background_color:"#ff3d7f",
          icon:"fa-solid fa-gauge-high"
      },
      {
          title:"MODERATE",
          path:"assets/CoversSrc/BlindingLights.jpg",
          background_color:"#f76707",
          icon:"fa-solid fa-wave-square"
      },
      {
          title:"SLOW",
          path:"assets/CoversSrc/OceanEyes.jpg",
          background_color:"#1c7ed6",
          icon:"fa-solid fa-feather"
      },
      {
          title:"VARIED",
          path:"assets/CoversSrc/everythingiwanted.jpg",
          background_color:"#7048e8",
          icon:"fa-solid fa-shuffle"
      }
  ]

constructor(public tempoList:GeneratedsongsService){
}
setType(choice:string){
    this.tempoList.collectingSongType("tempo",choice);
}

}
