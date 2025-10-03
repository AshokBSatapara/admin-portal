import { Injectable } from '@angular/core';

//import { Workbook } from 'exceljs';
import * as ExcelJS from "exceljs/dist/exceljs.min.js";
import * as fs from 'file-saver';

const EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
const EXCEL_EXTENSION = '.xlsx';

@Injectable({
  providedIn: 'root'
})
export class ExcelService {

  constructor() { }

  async generateExcel(data:any[]) {


    // Excel Title, Header, Data
    const title = 'Yearly Social Sharing Education For Betterment';
    let headers = ["UserID","CandidateName","ExamName","EmailID","MobileNumber","DownloadDate"];

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Hall Ticket Report');



let sheetColumns = [];
                
for (let h = 0; h < headers.length; h++) {
    let header = {
        header: headers[h],
        key: headers[h]
    }
    sheetColumns.push(header);
}
worksheet.columns = sheetColumns;

for (const r of data) {
    worksheet.addRow(r);
}

const firstRow = worksheet.getRow(1);

firstRow.eachCell(function (cell, colNumber) {
    if (cell.value)
        cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'C0C0C0' }
        };

    cell.font = {

        size: 14,

        bold: true
    };
});


// Generate Excel File with given name
    workbook.xlsx.writeBuffer().then((data: any) => {
  const blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  fs.saveAs(blob, 'hallTicketReport.xlsx');
});

  }
}
