import { Component, OnInit } from "@angular/core";
import { AppTabService } from "../../shared/services";
import { SettingsService,CoreService } from "../../shared";
import { debounceTime, first } from "rxjs/operators";
import { Subject } from "rxjs";

@Component({
  selector: "app-app-tab-sequence",
  templateUrl: "./app-tab-sequence.component.html",
  styleUrls: ["./app-tab-sequence.component.scss"]
})
export class AppTabSequenceComponent implements OnInit {
  private _success = new Subject<string>();

  //alerts
  errorMessage = null;
  successMessage = null;

  errorMessage1 = null;
  successMessage1 = null;

  settingResult: any;
  meridian = true;
  time_zone =    new Date().getTimezoneOffset();
  setting: any = {
    selection: "",
    firstoption: "",
    secondoption: "",
    thirdoption: ""
  };
  tabs: any = [];

  regDetails: any = {
    // _id: "",
    reg_startdate: "",
    reg_starttime: { hour: 0, minute: 0 },
    reg_enddate : "",
    reg_endtime: { hour: 0, minute: 0 },

  };

  constructor(
    private core: CoreService,
    private appTabService: AppTabService,
    private settingsService: SettingsService
  ) {}

  ngOnInit() {
    this.getSetting();
    this.getRegData();
    this.initAlert();
    this.appTabService
      .loadAll()
      .pipe(first())
      .subscribe(res => {
        this.tabs = res;
        this.tabs.sort(function(a, b) {
          if (a.sequence > b.sequence) {
            return 1;
          }
          if (a.sequence < b.sequence) {
            return -1;
          }
          return 0;
        });
      });
  }
  initAlert() {
    this._success.subscribe(message => (this.successMessage = message));
    this._success
      .pipe(debounceTime(2000))
      .subscribe(() => (this.successMessage = null));
  }

  makeDate(d:any) {
    return this.core.toDate(d);
  }

  onCheckChange(tab) {
    this.appTabService
      .handleActive(tab)
      .pipe(first())
      .subscribe(res => {});
  }

  moveUp(tab:any) {
    var seq = tab.sequence;

    for (var i = 0; i < this.tabs.length; i++) {
      if (this.tabs[i].sequence == seq - 1) {
        this.tabs[i].sequence = seq;
        tab.sequence = seq - 1;
        this.appTabService
          .handleSequence(tab, this.tabs[i])
          .pipe(first())
          .subscribe(res => {});
        break;
      }
    }
  }

  moveDown(tab:any) {
    var seq = tab.sequence;

    for (var i = 0; i < this.tabs.length; i++) {
      if (this.tabs[i].sequence == seq + 1) {
        this.tabs[i].sequence = seq;
        tab.sequence = seq + 1;
        this.appTabService
          .handleSequence(tab, this.tabs[i])
          .pipe(first())
          .subscribe(res => {});
        break;
      }
    }
  }

  onSave() {
    this.settingsService
      .saveSettings(this.setting)
      .pipe(first())
      .subscribe(res => {
        this._success.next("content saved..");
        this.getSetting();
      });
  }

  getRegData() {
    this.settingsService
      .getSettings()
      .pipe(first())
      .subscribe(res => {
        this.regDetails = res;

        this.regDetails.reg_startdate = this.makeDate(this.regDetails.reg_startdate);
        this.regDetails.reg_enddate = this.makeDate(this.regDetails.reg_enddate);
      });
  }

  saveRegDate() {

    if (!this.regDetails.reg_startdate || !this.regDetails.reg_starttime) {
        alert("Please enter the Application Start Date & Time");
      return;
    }

    if (!this.regDetails.reg_enddate || !this.regDetails.reg_endtime) {
        alert("Please enter the Application End Date & Time");
      return;
    }

    let data = Object.assign({}, this.regDetails);
    data.reg_startdate = this.core.fromDate(this.regDetails.reg_startdate);
    data.reg_enddate = this.core.fromDate(this.regDetails.reg_enddate);
    data.time_zone = this.time_zone;


    this.settingsService
      .saveRegDate(data)
      .pipe(first())
      .subscribe(res => {
        // this._success.next("content saved..");
        //this.errorMessage1 = null;
        this.successMessage1 = "Saved Successfully ........";
        this.getRegData();
       // this.getSetting();
      });
  }

  getSetting() {
    this.settingsService
      .getSettings()
      .pipe(first())
      .subscribe(res => {
        this.setting = res;
      });
  }

  onAppStartTimeChanged(x) {
    //console.log("time ==> ", this.examDetails.app_starttime, x);
  }
  onAppEndTimeChanged(x) {
    //console.log("date is => ", this.examDetails.app_enddate);
  }
}
