import { Component, OnInit, Input, Output, EventEmitter } from "@angular/core";
import { RegistrationReportService } from "../../../app/shared";
import { first } from "rxjs/operators";
import { CandidateService,CoreService,SettingsService } from '../../../app/shared/services';
import { ConstantService } from "../../../app/shared/services/constant/constant.service";
import { ExcelService } from "../../../app/shared/services/excel.service";
import * as moment from "moment";


@Component({
  selector: "app-report-download",
  templateUrl: "./report-download.component.html",
  styleUrls: ["./report-download.component.scss"]
})
export class ReportDownloadComponent implements OnInit {
  
  pageSize = 25;
  currentPage = 1;
  reportsCount=0;
  reports=[];
  error:any;
  freitag= false;
  success:any;
  hallTicketAvailable:boolean;
  isDisabled: boolean = false;

  constructor(
    private registrationReportService: RegistrationReportService,
    private core: CoreService,
    private constantApi: ConstantService,
    private settingsService: SettingsService,
    private excelService: ExcelService
  ) {}

  ngOnInit() {
    this.getReports();
    this.getSettings();
  }

  getAllReports() {
    this.reports = [];
    this.getReports();
  }
  getReports () {

    this.registrationReportService
    .getAllReports(this.currentPage, this.pageSize )
    .pipe(first())
    .subscribe(res => {
      this.reports = res["data"];
      this.reportsCount = res["count"];
    });
  }
  fetchReportData(e) {
    this.currentPage = e;
    this.getReports();
  }
  onDownload(reportId){
    this.error = null;
    this.freitag = true;
    this.registrationReportService
    .downloadReport(reportId)
    .pipe(first())
    .subscribe(res => {
      if(res["error"]){
        this.error = res["error"];
        this.freitag = false;
        return;
      } else {
        var a = document.createElement('a');
                var blob = new Blob([s2ab(atob(res["buffer"]))], {
                    type: ''
                });
                a.href = URL.createObjectURL(blob);
                a.download = res["name"];
                a.click();
                this.freitag = false;
      };

      function s2ab(s) {
        var buf = new ArrayBuffer(s.length);
        var view = new Uint8Array(buf);
        for (var i = 0; i != s.length; ++i) view[i] = s.charCodeAt(i) & 0xFF;
        return buf;
    }
      
    
    });
  }


  getSettings (){
    this.settingsService.getSettings ()
    .pipe (first())
    .subscribe ( (res:any) =>{
      if (res){
        this.hallTicketAvailable = res.hall_ticket || false;
      }else {
        this.hallTicketAvailable = true;
      }
      
    });
  }

  downloadHallTicketReport(){
    this.isDisabled = true;
    alert("This report will be available soon");
    this.registrationReportService
      .downloadHallTicketReport()
      .pipe(first())
      .subscribe(res => {
        
        if(!res || res["status"] === "error"){
          this.error = res["error"];
          return;
        } else {
          this.success =  res["message"];
          this.excelService.generateExcel(res['data']);
          alert("Report Generated Successfully Please Check Download Section!");
          this.isDisabled = false;
          return;
        }

      });
  }

  

}
