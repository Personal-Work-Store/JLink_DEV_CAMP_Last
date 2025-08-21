// sap.ui.define([
//     "sap/ui/core/mvc/Controller",
//     "../model/formatter"
// ], function(Controller, formatter) {
//     "use strict";
//     return Controller.extend("ui5.walkthrough.controller.Detail", {
//       formatter: formatter,  
//       onInit: function () {
//             this.getOwnerComponent().getRouter().getRoute("detail").attachPatternMatched(this._onObjectMatched, this);
//         },
//         _onObjectMatched: function(oEvent) {
//             var sId = oEvent.getParameter("arguments").id;
//             this.getView().bindElement({
//                 path: "/Request(" + sId + ")"
//             });
//         },
//         onEdit: function() {
//             // 편집 기능 구현
//         },
//         onDelete: function() {
//             // 삭제 기능 구현
//         }
//     });
// });

sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageBox",
    "sap/m/MessageToast",
    "../model/formatter"
], function(Controller, JSONModel, MessageBox, MessageToast, formatter) {
    "use strict";
    
    return Controller.extend("ui5.walkthrough.controller.Detail", {
        formatter: formatter,
        
        onInit: function () {
            // 편집 모드를 관리하는 뷰 모델 생성
            var oViewModel = new JSONModel({
                editMode: false,
                busy: false
            });
            this.getView().setModel(oViewModel, "view");
            
            // 라우터 연결
            this.getOwnerComponent().getRouter().getRoute("detail").attachPatternMatched(this._onObjectMatched, this);
        },
        
        _onObjectMatched: function(oEvent) {
            var sId = oEvent.getParameter("arguments").id;
            var sPath = "/Request(" + sId + ")";
            var that = this;
            
            // busy indicator 표시
            this.getView().getModel("view").setProperty("/busy", true);
            
            // 바인딩 설정
            this.getView().bindElement({
                path: sPath,
                events: {
                    change: function(oEvent) {
                        // 데이터 로딩 완료 후 처리
                        that.getView().getModel("view").setProperty("/busy", false);
                        that.getView().getModel("view").setProperty("/editMode", false);
                        that._backupData();
                    },
                    dataRequested: function() {
                        that.getView().getModel("view").setProperty("/busy", true);
                    },
                    dataReceived: function() {
                        that.getView().getModel("view").setProperty("/busy", false);
                    }
                }
            });
        },
        
        /**
         * 편집 모드로 전환
         */
        onEdit: function() {
            var oBindingContext = this.getView().getBindingContext();
            
            // 바인딩 컨텍스트 확인
            if (!oBindingContext) {
                MessageBox.error("데이터 로딩 중입니다. 잠시 후 다시 시도해주세요.");
                return;
            }
            
            // 데이터가 완전히 로드되었는지 확인
            var oData = oBindingContext.getObject();
            if (!oData || !oData.request_number) {
                MessageBox.error("데이터 로딩이 완료되지 않았습니다. 잠시 후 다시 시도해주세요.");
                return;
            }
            
            // 현재 데이터 백업
            this._backupData();
            
            // 편집 모드 활성화
            this.getView().getModel("view").setProperty("/editMode", true);
            MessageToast.show("편집 모드가 활성화되었습니다.");
        },
        
        /**
         * 데이터 저장
         */
        onSave: function() {
            var oBindingContext = this.getView().getBindingContext();
            
            if (!oBindingContext) {
                MessageBox.error("바인딩 컨텍스트를 찾을 수 없습니다.");
                return;
            }
            
            // 필수 필드 검증
            if (!this._validateRequiredFields()) {
                return;
            }
            
            var oData = oBindingContext.getObject();
            var that = this;
            
            // Busy indicator 표시
            this.getView().getModel("view").setProperty("/busy", true);
            
            // OData V4 방식으로 업데이트 (수정된 방식)
            var oUpdateData = {
                request_product: oData.request_product,
                request_quantity: parseInt(oData.request_quantity),
                requestor: oData.requestor,
                request_date: oData.request_date,
                request_state: oData.request_state,
                request_reason: oData.request_reason || "",
                request_estimated_price: parseInt(oData.request_estimated_price) || null,
                request_reject_reason: oData.request_reject_reason || ""
            };
            
            var oRequestSettings = {
                type: 'PATCH',
                async: true,
                data: JSON.stringify(oUpdateData),
                url: "/odata/v4/request/Request/" + oData.request_number,
                beforeSend: function (xhr) {
                    xhr.setRequestHeader('Content-type', 'application/json');
                },
                timeout: 10000
            };
            
            $.ajax(oRequestSettings)
                .done(function(result) {
                    MessageToast.show("요청이 성공적으로 수정되었습니다.");
                    that.getView().getModel("view").setProperty("/editMode", false);
                    that.getView().getModel("view").setProperty("/busy", false);
                    
                    // 모델 새로고침
                    that.getView().getModel().refresh();
                })
                .fail(function(xhr, status, error) {
                    that.getView().getModel("view").setProperty("/busy", false);
                    var sErrorMessage = "수정 중 오류가 발생했습니다: ";
                    
                    try {
                        var oErrorResponse = JSON.parse(xhr.responseText);
                        sErrorMessage += oErrorResponse.error?.message || error;
                    } catch(e) {
                        sErrorMessage += error;
                    }
                    
                    MessageBox.error(sErrorMessage);
                });
        },
        
        /**
         * 편집 취소
         */
        onCancel: function() {
            var that = this;
            
            MessageBox.confirm("편집을 취소하시겠습니까? 변경사항이 모두 사라집니다.", {
                title: "편집 취소",
                onClose: function(oAction) {
                    if (oAction === MessageBox.Action.OK) {
                        that._restoreBackupData();
                        that.getView().getModel("view").setProperty("/editMode", false);
                        MessageToast.show("편집이 취소되었습니다.");
                    }
                }
            });
        },

        /**
         * 원본 데이터 백업
         */
        _backupData: function() {
            var oBindingContext = this.getView().getBindingContext();
            if (oBindingContext) {
                var oData = oBindingContext.getObject();
                if (oData) {
                    this._originalData = JSON.parse(JSON.stringify(oData));
                }
            }
        },
        
        /**
         * 백업된 데이터로 복원
         */
        _restoreBackupData: function() {
            if (this._originalData) {
                var oModel = this.getView().getModel();
                var oBindingContext = this.getView().getBindingContext();
                var sPath = oBindingContext.getPath();
                
                try {
                    Object.keys(this._originalData).forEach(function(sKey) {
                        if (sKey !== "__metadata") {
                            oModel.setProperty(sPath + "/" + sKey, this._originalData[sKey]);
                        }
                    }.bind(this));
                } catch(e) {
                    console.error("데이터 복원 중 오류:", e);
                    window.location.reload();
                }
            }
        },
        
        /**
         * 레코드 삭제
         */
        onDelete: function() {
            var oBindingContext = this.getView().getBindingContext();
            var oData = oBindingContext.getObject();
            var that = this;
            
            MessageBox.confirm("요청 번호 " + oData.request_number + "을(를) 삭제하시겠습니까?", {
                title: "삭제 확인",
                onClose: function(oAction) {
                    if (oAction === MessageBox.Action.OK) {
                        that._deleteRequest(oData.request_number);
                    }
                }
            });
        },
        
        /**
         * 실제 삭제 실행
         */
        _deleteRequest: function(iRequestNumber) {
            var that = this;
            
            $.ajax({
                type: 'DELETE',
                async: true,
                url: "/odata/v4/request/Request/" + iRequestNumber
            })
            .done(function() {
                MessageToast.show("요청이 성공적으로 삭제되었습니다.");
                // 목록 페이지로 돌아가기
                that.getOwnerComponent().getRouter().navTo("worklist");
            })
            .fail(function(xhr, status, error) {
                var sErrorMessage = "삭제 중 오류가 발생했습니다: " + (xhr.responseJSON?.error?.message || error);
                MessageBox.error(sErrorMessage);
            });
        },
        
        /**
         * 필수 필드 검증
         */
        _validateRequiredFields: function() {
            var oBindingContext = this.getView().getBindingContext();
            var oData = oBindingContext.getObject();
            
            if (!oData.request_product || !oData.request_product.trim()) {
                MessageBox.error("요청 물품을 입력해주세요.");
                return false;
            }
            
            if (!oData.request_quantity || oData.request_quantity <= 0) {
                MessageBox.error("요청 수량을 올바르게 입력해주세요.");
                return false;
            }
            
            if (!oData.requestor || !oData.requestor.trim()) {
                MessageBox.error("요청자를 입력해주세요.");
                return false;
            }
            
            return true;
        },
        
        // /**
        //  * 원본 데이터 백업
        //  */
        // _backupData: function() {
        //     var oBindingContext = this.getView().getBindingContext();
        //     if (oBindingContext) {
        //         this._originalData = Object.assign({}, oBindingContext.getObject());
        //     }
        // },
        
        // /**
        //  * 백업된 데이터로 복원
        //  */
        // _restoreBackupData: function() {
        //     if (this._originalData) {
        //         var oModel = this.getView().getModel();
        //         var oBindingContext = this.getView().getBindingContext();
        //         var sPath = oBindingContext.getPath();
                
        //         // 원본 데이터로 복원
        //         Object.keys(this._originalData).forEach(function(sKey) {
        //             oModel.setProperty(sPath + "/" + sKey, this._originalData[sKey]);
        //         }.bind(this));
        //     }
        // },
        
        /**
         * 네비게이션 - 뒤로가기
         */
        onNavBack: function() {
            var oHistory = sap.ui.core.routing.History.getInstance();
            var sPreviousHash = oHistory.getPreviousHash();

            if (sPreviousHash !== undefined) {
                window.history.go(-1);
            } else {
                this.getOwnerComponent().getRouter().navTo("worklist", {}, true);
            }
        }
    });
});
