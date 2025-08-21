// sap.ui.define([], () => {
// 	"use strict";

// 	return {
// 		statusText(sStatus) {
// 			const oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
// 			switch (sStatus) {
// 				case "A":
// 					return oResourceBundle.getText("invoiceStatusA");
// 				case "B":
// 					return oResourceBundle.getText("invoiceStatusB");
// 				case "C":
// 					return oResourceBundle.getText("invoiceStatusC");
// 				default:
// 					return sStatus;
// 			}
// 		}
// 	};
// });
sap.ui.define([], function () {
    "use strict";

    return {
        /**
         * 상태 텍스트 포맷터 (한글 텍스트 반환)
         * @param {string} sStatus - 상태 코드 (A, B, C 등)
         * @returns {string} - 한글 상태 텍스트
         */
        statusText: function (sStatus) {
            const oResourceBundle = this.getOwnerComponent().getModel("i18n").getResourceBundle();
            switch (sStatus) {
                case "A":
                    return oResourceBundle.getText("approved");
                case "B":
                    return oResourceBundle.getText("pending");
                case "C":
                    return "반려"; // 또는 oResourceBundle.getText("rejected")
                default:
                    return sStatus;
            }
        },

        /**
         * 상태 State 포맷터 (UI5 ValueState 반환)
         * @param {string} sStatus - 상태 코드 (A, B, C 등)
         * @returns {string} - UI5 ValueState ("Success", "Warning", "Error", "None")
         */
        statusState: function (sStatus) {
            switch (sStatus) {
                case "A":
                    return "Success";   // 승인 -> 녹색
                case "B":
                    return "Warning";   // 처리대기 -> 노란색
                case "C":
                    return "Error";     // 반려 -> 빨간색
                default:
                    return "None";      // 기타 -> 기본색
            }
        },

        /**
         * 숫자 포맷터 (천단위 콤마)
         * @param {number} iNumber - 숫자값
         * @returns {string} - 포맷된 숫자 문자열
         */
        numberText: function (iNumber) {
            if (typeof iNumber !== "number") {
                return iNumber;
            }
            return new Intl.NumberFormat('ko-KR').format(iNumber);
        },

        /**
         * 날짜 포맷터 (YYYY-MM-DD -> YYYY년 MM월 DD일)
         * @param {string} sDate - 날짜 문자열 (YYYY-MM-DD)
         * @returns {string} - 포맷된 날짜 문자열
         */
        dateText: function (sDate) {
            if (!sDate) {
                return sDate;
            }
            
            try {
                const oDate = new Date(sDate);
                if (isNaN(oDate.getTime())) {
                    return sDate; // 유효하지 않은 날짜면 원본 반환
                }
                
                const year = oDate.getFullYear();
                const month = String(oDate.getMonth() + 1).padStart(2, '0');
                const day = String(oDate.getDate()).padStart(2, '0');
                
                return `${year}년 ${month}월 ${day}일`;
            } catch (e) {
                return sDate; // 오류 시 원본 반환
            }
        },

        /**
         * 요청 번호 포맷터 (10자리 숫자를 하이픈으로 구분)
         * @param {number} iRequestNumber - 요청 번호
         * @returns {string} - 포맷된 요청 번호
         */
        requestNumberText: function (iRequestNumber) {
            if (!iRequestNumber) {
                return iRequestNumber;
            }
            
            const sNumber = String(iRequestNumber);
            if (sNumber.length === 10) {
                return `${sNumber.substr(0, 4)}-${sNumber.substr(4, 3)}-${sNumber.substr(7, 3)}`;
            }
            return sNumber;
        }
    };
});
