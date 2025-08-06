import { Component, OnInit, Input } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { ExamListService } from "../../shared/services/exam-list/exam-list.service";
import { first } from "rxjs/operators";
import Swal from "sweetalert2";

@Component({
  selector: "app-exam-costinfo",
  templateUrl: "./exam-costinfo.component.html",
  styleUrls: ["./exam-costinfo.component.scss"]
})
export class ExamCostinfoComponent implements OnInit {
  examCostInfo: any = [];
  examId: any;
  @Input() feeType: any;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private examListService: ExamListService
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      this.examId = params.get("id");
    });
    if (this.examId) {
      this.getExamCostInfo(this.examId);
    }
  }

  addcCostInfo() {
    this.router.navigate([
      "admin/exam-costinfo/" +
        this.examId +
        "/cost/" +
        "new" +
        "/type/" +
        this.feeType
    ]);
  }

  getExamCostInfo(examid) {
    //console.log("in componenet", examid);
    this.examListService
      .getExamCostInfo(examid)
      .pipe(first())
      .subscribe(res => {
        this.examCostInfo = res;
       // console.log("chk result", res);
      });
  }

  onEdit(id) {
    this.router.navigate([
      "admin/exam-costinfo/" +
        this.examId +
        "/cost/" +
        id +
        "/type/" +
        this.feeType
    ]);
  }

  onDelete(id) {
    console.log("id", id);

    Swal.fire({
      title: "Are you sure?",
      text: "Eligibility Criteria will be deleted. This action cannot be reversed!",
      icon: "warning",  // Updated 'type' to 'icon'
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "No, keep it"
    }).then((result) => {  // Use correct typing for SweetAlert2 result
      if (result.isConfirmed) {  // Use 'isConfirmed' instead of 'result.value'
        Swal.fire("Deleted!", "Eligibility Criteria has been deleted.", "success");
        
        // Call service to delete exam cost info
        this.examListService
          .deleteExamCostInfo(id)
          .pipe(first())
          .subscribe({
            next: (res) => {
              this.getExamCostInfo(this.examId);  // Refresh exam cost info
            },
            error: (err) => {
              console.error('Failed to delete exam cost info:', err);
              Swal.fire("Error", "An error occurred while deleting.", "error");
            }
          });
    
      } else if (result.isDismissed && result.dismiss === Swal.DismissReason.cancel) {
        Swal.fire("Cancelled", "Eligibility Criteria is not deleted :)", "error");
      }
    });

   
  }
}
