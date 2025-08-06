import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { ExamListService } from "../../shared/services/exam-list/exam-list.service";
import * as moment from "moment";
import { first } from "rxjs/operators";
import { CoreService } from '../../../app/shared';
import Swal from "sweetalert2";



@Component({
  selector: "app-exam-list",
  templateUrl: "./exam-list.component.html",
  styleUrls: ["./exam-list.component.scss"]
})
export class ExamListComponent implements OnInit {
  exams: any = [];
  appStartDateTime: any;
  appEndDateTime: any;
  examList: any;

  filter: any = {
    key: ""
  };

  /*** for paginaton start */
  pageSize = 25;
  currentPage = 1;
  examCount = 0;

  /** end pagination */

  constructor(
    private core: CoreService,
    private router: Router,
    private examListServiceApi: ExamListService
  ) { }

  ngOnInit() {
    this.getExams();
    this.getExamList();
  }

  addExam() {
    this.router.navigate(["admin/exam/new"]);
  }

  getExams() {
    this.examListServiceApi
      .getExams()
      .pipe(first())
      .subscribe(res => {
        this.exams = res;
      });
  }

  getFormatDateTime(xdate, xtime) {
    if (xdate) {


      let d = moment(xdate, this.core.dateFormat())
        .add(xtime.hour, "hour")
        .add(xtime.minute, 'minute');

      // var d = new Date(year, month, day, xtime.hour, xtime.minute);
      return moment(d).format("DD MMM YYYY hh:mm A");
    } else {
      return "";
    }
  }

  onEdit(id) {
    this.router.navigate(["admin/exam/" + id]);
  }

  deleteExam(id) {


    Swal.fire({
      title: "Are you sure?",
      text: "Exam will be deleted",
      icon: "warning", // 'type' is deprecated, use 'icon'
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "No, keep it"
    }).then((result) => {
      if (result.isConfirmed) {  // Use 'isConfirmed' instead of 'value'
        this.examListServiceApi
          .deleteExam(id)
          .pipe(first())  // Ensure the observable completes after the first emission
          .subscribe({
            next: (res) => {
              this.exams = res;
              this.getExams(); // Refresh the list of exams
              Swal.fire("Deleted!", "The exam has been deleted.", "success");
            },
            error: (err) => {
              Swal.fire("Error", "Failed to delete the exam.", "error"); // Handle errors properly
            }
          });
      } else if (result.isDismissed) {  // Handle dismissal more specifically
        Swal.fire("Cancelled", "The exam is safe.", "info");
      }
    });


   
  }

  getExamList() {
    this.examListServiceApi
      .getExamList(this.currentPage, this.pageSize, this.filter)
      .pipe(first())
      .subscribe(res => {
        this.examCount = res["count"];
        this.exams = res["data"];
      });
  }

  fetchUserData(e) {
    this.currentPage = e;
    this.getExamList();
  }
}
