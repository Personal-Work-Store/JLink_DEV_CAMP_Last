sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "../model/formatter"
], function (Controller, Filter, FilterOperator, Sorter, MessageToast, MessageBox, formatter) {
    "use strict";

    return Controller.extend("ui5.walkthrough.controller.Overview", {

        formatter: formatter,

        onInit: function () {
            // 초기화 로직 (필요시)
        },

        // 필터 수집
        _collectFilters: function () {
            const vNo = this.byId("inpNo").getValue();
            const vProd = this.byId("inpProd").getValue();
            const vReq = this.byId("inpReqor").getValue();
            const vDate = this.byId("dpDate").getValue();
            const vSt = this.byId("cbState").getSelectedKey();

            const a = [];
            if (vNo) a.push(new Filter("request_number", FilterOperator.EQ, parseInt(vNo, 10)));
            if (vProd) a.push(new Filter("request_product", FilterOperator.Contains, vProd));
            if (vReq) a.push(new Filter("requestor", FilterOperator.Contains, vReq));
            if (vDate) a.push(new Filter("request_date", FilterOperator.EQ, vDate));
            if (vSt) a.push(new Filter("request_state", FilterOperator.EQ, vSt));
            return a;
        },

        // 검색
        onSearch: function () {
            const oBinding = this.byId("tbl").getBinding("items");
            oBinding.filter(this._collectFilters(), "Application");
        },

        // 초기화
        onReset: function () {
            this.byId("inpNo").setValue("");
            this.byId("inpProd").setValue("");
            this.byId("inpReqor").setValue("");
            this.byId("dpDate").setValue("");
            this.byId("cbState").setSelectedKey("");
            this.onSearch();
        },

        // 항목 선택
        onItemPress: function (oEvent) {
            const oObj = oEvent.getSource().getBindingContext().getObject();
            const id = oObj.request_number;
            this.getOwnerComponent().getRouter().navTo("detail", { id: id });
        },

        // 생성
        // onCreate 메소드 수정
        // ✅ 올바른 onCreate 메소드
        onCreate: function () {
            if (!this._oCreateDialog) {
                this._oCreateDialog = this.loadFragment({
                    name: "ui5.walkthrough.view.CreateDialog"
                });
            }

            Promise.resolve(this._oCreateDialog).then(function (oDialog) {
                // 폼 초기화
                this._clearCreateForm(oDialog);

                // 현재 날짜 설정
                const oDatePicker = oDialog.getContent()[0].getContent().find(
                    control => control.getId && control.getId().includes("createDatePicker")
                );
                if (oDatePicker) {
                    const today = new Date().toISOString().split('T')[0];
                    oDatePicker.setValue(today);
                }

                oDialog.open();
            }.bind(this));
        },

        // ✅ 수정된 onCreateConfirm 메소드
        onCreateConfirm: function () {
            // Promise를 통해 Dialog 객체 가져오기
            Promise.resolve(this._oCreateDialog).then(function (oDialog) {
                const oContent = oDialog.getContent()[0]; // SimpleForm

                // 폼 데이터 수집
                const oData = this._collectCreateData(oContent);

                if (oData.request_quantity < 1 || oData.request_quantity > 100) {
                    sap.m.MessageBox.error("요청 수량은 1 이상 100 이하로 입력하세요.");
                    return;
                }

                // 유효성 검증
                if (!this._validateCreateData(oData)) {
                    return;
                }

                // AJAX로 데이터 생성
                this._performCreate(oData, oDialog);
            }.bind(this));
        },

        // ✅ 생성 취소
        onCreateCancel: function () {
            Promise.resolve(this._oCreateDialog).then(function (oDialog) {
                oDialog.close();
            });
        },

        // 폼 초기화
        _clearCreateForm: function (oDialog) {
            const aControls = oDialog.getContent()[0].getContent(); // SimpleForm의 content
            aControls.forEach(function (oControl) {
                if (oControl.getValue) {
                    oControl.setValue("");
                } else if (oControl.setSelectedKey) {
                    oControl.setSelectedKey("");
                }
            });
        },

        // 생성 데이터 수집
        // ✅ 올바른 _collectCreateData 메소드 수정
        _collectCreateData: function (oContent) {
            const aControls = oContent.getContent();

            // 더 작은 범위의 유니크 숫자 생성
            const uniqueNumber = Math.floor(Math.random() * 999999) + 100000; // 6자리 숫자

            return {
                request_number: uniqueNumber, // 더 작은 숫자 사용
                request_product: this._getControlValueById(aControls, "createProductInput"),
                request_quantity: parseInt(this._getControlValueById(aControls, "createQuantityInput")) || 1,
                requestor: this._getControlValueById(aControls, "createRequestorInput"),
                request_date: this._getControlValueById(aControls, "createDatePicker") || new Date().toISOString().split('T')[0],
                request_state: this._getControlValueById(aControls, "createStateSelect") || "A",
                request_reason: this._getControlValueById(aControls, "createReasonInput") || "",
                request_estimated_price: parseInt(this._getControlValueById(aControls, "createPriceInput")) || null,
                request_reject_reason: ""
            };
        },


        // ID로 컨트롤 값 가져오기
        _getControlValueById: function (aControls, sIdSuffix) {
            const oControl = aControls.find(control =>
                control.getId && control.getId().includes(sIdSuffix)
            );
            if (oControl) {
                if (oControl.getValue) {
                    return oControl.getValue();
                } else if (oControl.getSelectedKey) {
                    return oControl.getSelectedKey();
                }
            }
            return "";
        },

        // 유효성 검증
        _validateCreateData: function (oData) {
            const aErrors = [];

            if (!oData.request_product || oData.request_product.trim() === "") {
                aErrors.push("요청 물품을 입력하세요.");
            }
            if (!oData.requestor || oData.requestor.trim() === "") {
                aErrors.push("요청자를 입력하세요.");
            }
            if (oData.request_quantity < 1) {
                aErrors.push("요청 수량은 1 이상이어야 합니다.");
            }

            if (aErrors.length > 0) {
                MessageBox.error("다음 항목을 확인해주세요:\n• " + aErrors.join("\n• "));
                return false;
            }
            return true;
        },

        // 실제 생성 처리
        _performCreate: function (oData, oDialog) {
            const that = this;

            $.ajax({
                type: 'POST',
                url: '/odata/v4/request/Request',
                data: JSON.stringify(oData),
                contentType: 'application/json',
                timeout: 10000,
                beforeSend: function (xhr) {
                    xhr.setRequestHeader('Content-type', 'application/json');
                }
            })
                .done(function (result) {
                    MessageToast.show("새로운 요청이 성공적으로 생성되었습니다.");
                    oDialog.close();

                    // 테이블 새로고침
                    that.byId("tbl").getBinding("items").refresh();
                })
                .fail(function (xhr, status, error) {
                    MessageBox.error("요청 생성에 실패했습니다: " + (xhr.responseJSON?.error?.message || error));
                });
        },




        // 선택 변경 (체크박스)
        onSelectionChange: function (oEvent) {
            const oTable = oEvent.getSource();
            const aSelectedItems = oTable.getSelectedItems();
            const bHasSelection = aSelectedItems.length > 0;

            // 선택된 항목이 있으면 삭제 버튼 활성화
            this.byId("btnDeleteSelected").setEnabled(bHasSelection);
        },

        // 선택된 항목 삭제
        // 선택된 항목 삭제
        onDeleteSelected: function () {
            const oTable = this.byId("tbl");
            const aSelectedItems = oTable.getSelectedItems();

            if (aSelectedItems.length === 0) {
                MessageToast.show("삭제할 항목을 선택하세요.");
                return;
            }

            const sMessage = aSelectedItems.length === 1 ?
                "선택한 항목을 삭제하시겠습니까?" :
                `선택한 ${aSelectedItems.length}개 항목을 삭제하시겠습니까?`;

            MessageBox.confirm(sMessage, {
                title: "삭제 확인",
                actions: [MessageBox.Action.DELETE, MessageBox.Action.CANCEL],
                emphasizedAction: MessageBox.Action.DELETE,
                onClose: function (oAction) {
                    if (oAction === MessageBox.Action.DELETE) {
                        this._performBatchDelete(aSelectedItems, oTable);
                    }
                }.bind(this)
            });
        },

        // 일괄 삭제 처리
        _performBatchDelete: function (aSelectedItems, oTable) {
            const that = this;
            const aDeletePromises = [];

            // 삭제할 요청 번호들 수집
            const aRequestNumbers = aSelectedItems.map(function (oItem) {
                const oContext = oItem.getBindingContext();
                return oContext.getObject().request_number;
            });

            // 각 항목에 대해 DELETE 요청
            aRequestNumbers.forEach(function (requestNumber) {
                const deletePromise = new Promise(function (resolve, reject) {
                    $.ajax({
                        type: 'DELETE',
                        url: `/odata/v4/request/Request/${requestNumber}`,
                        timeout: 10000
                    })
                        .done(function () {
                            resolve(requestNumber);
                        })
                        .fail(function (xhr, status, error) {
                            reject({
                                requestNumber: requestNumber,
                                error: xhr.responseJSON?.error?.message || error
                            });
                        });
                });
                aDeletePromises.push(deletePromise);
            });

            // 모든 삭제 요청 처리
            Promise.allSettled(aDeletePromises)
                .then(function (results) {
                    const aSuccess = results.filter(r => r.status === 'fulfilled');
                    const aFailed = results.filter(r => r.status === 'rejected');

                    if (aSuccess.length > 0) {
                        MessageToast.show(`${aSuccess.length}개 항목이 삭제되었습니다.`);

                        // 테이블 새로고침
                        that.byId("tbl").getBinding("items").refresh();
                        oTable.removeSelections();
                        that.byId("btnDeleteSelected").setEnabled(false);
                    }

                    if (aFailed.length > 0) {
                        const sErrorMsg = `${aFailed.length}개 항목 삭제에 실패했습니다:\n` +
                            aFailed.map(f => `• 요청번호 ${f.reason.requestNumber}: ${f.reason.error}`).join('\n');
                        MessageBox.error(sErrorMsg);
                    }
                })
                .catch(function (error) {
                    MessageBox.error("삭제 처리 중 오류가 발생했습니다: " + error.message);
                });
        },

        // 단일 항목 삭제 (추가 기능)
        onDeleteSingle: function (oEvent) {
            const oButton = oEvent.getSource();
            const oContext = oButton.getBindingContext();
            const oData = oContext.getObject();

            MessageBox.confirm(
                `요청번호 ${oData.request_number}을(를) 삭제하시겠습니까?`,
                {
                    title: "삭제 확인",
                    actions: [MessageBox.Action.DELETE, MessageBox.Action.CANCEL],
                    emphasizedAction: MessageBox.Action.DELETE,
                    onClose: function (oAction) {
                        if (oAction === MessageBox.Action.DELETE) {
                            this._performSingleDelete(oData.request_number);
                        }
                    }.bind(this)
                }
            );
        },

        // 단일 삭제 처리
        _performSingleDelete: function (requestNumber) {
            const that = this;

            $.ajax({
                type: 'DELETE',
                url: `/odata/v4/request/Request/${requestNumber}`,
                timeout: 10000
            })
                .done(function () {
                    MessageToast.show("요청이 성공적으로 삭제되었습니다.");
                    that.byId("tbl").getBinding("items").refresh();
                })
                .fail(function (xhr, status, error) {
                    MessageBox.error("삭제에 실패했습니다: " + (xhr.responseJSON?.error?.message || error));
                });
        },


        // ViewSettingsDialog 열기
        onOpenViewSettings: function () {
            if (!this._oViewSettingsDialog) {
                this._oViewSettingsDialog = this.loadFragment({
                    name: "ui5.walkthrough.view.ViewSettingsDialog"
                });
            }
            Promise.resolve(this._oViewSettingsDialog).then(function (oDialog) {
                oDialog.open();
            });
        },

        // ViewSettingsDialog 확인
        onViewSettingsConfirm: function (oEvent) {
            const mParams = oEvent.getParameters();
            const oBinding = this.byId("tbl").getBinding("items");

            // 정렬 적용
            const aSorters = [];
            if (mParams.sortItem) {
                aSorters.push(new Sorter(
                    mParams.sortItem.getKey(),
                    mParams.sortDescending
                ));
            }
            oBinding.sort(aSorters);

            // 필터 적용 (기존 애플리케이션 필터와 합치기)
            const aFilters = this._collectFilters();

            // ViewSettingsDialog의 필터 추가
            if (mParams.filterItems && mParams.filterItems.length > 0) {
                mParams.filterItems.forEach(function (oItem) {
                    const sKey = oItem.getKey();
                    if (sKey === "request_state_A") {
                        aFilters.push(new Filter("request_state", FilterOperator.EQ, "A"));
                    } else if (sKey === "request_state_B") {
                        aFilters.push(new Filter("request_state", FilterOperator.EQ, "B"));
                    }
                });
            }
            oBinding.filter(aFilters, "Application");

            // 그룹화 적용
            const aGroups = [];
            if (mParams.groupItem) {
                aGroups.push(new Sorter(
                    mParams.groupItem.getKey(),
                    false,
                    true // group
                ));
            }
            oBinding.sort(aGroups.concat(aSorters));

            // 상태 메시지
            let sMessage = "";
            if (mParams.sortItem) {
                sMessage += "정렬: " + mParams.sortItem.getText() +
                    (mParams.sortDescending ? " (내림차순)" : " (오름차순)");
            }
            if (mParams.filterItems && mParams.filterItems.length > 0) {
                sMessage += (sMessage ? ", " : "") + "필터: " + mParams.filterItems.length + "개";
            }
            if (mParams.groupItem) {
                sMessage += (sMessage ? ", " : "") + "그룹: " + mParams.groupItem.getText();
            }

            if (sMessage) {
                MessageToast.show(sMessage);
            }
        },

        // ViewSettingsDialog 취소
        onViewSettingsCancel: function () {
            // 취소 시 특별한 처리가 필요하면 구현
        },

        // ViewSettingsDialog 리셋
        onViewSettingsReset: function () {
            const oBinding = this.byId("tbl").getBinding("items");
            oBinding.sort([]);
            oBinding.filter(this._collectFilters(), "Application");
            MessageToast.show("정렬/필터/그룹화가 초기화되었습니다.");
        },

        onEstimateChange: function() {
            var qty = parseInt(this.byId("createQuantityInput").getValue(), 10) || 0;
            var price = parseFloat(this.byId("createPriceInput").getValue()) || 0;
            var total = qty * price;
            this.byId("totalEstimateText").setText(total.toLocaleString() + " 원");
        },

        _aSortState: {},

onColumnSort: function(oEvent) {
    var oButton = oEvent.getSource();
    var sProperty = this._getSortProperty(oButton);
    
    if (!sProperty) return;
    
    // 정렬 상태 토글
    var bDescending = this._aSortState[sProperty] || false;
    this._aSortState = {}; // 다른 컬럼 초기화
    this._aSortState[sProperty] = !bDescending;
    
    // 정렬 적용
    var oBinding = this.byId("tbl").getBinding("items");
    var aSorters = [new sap.ui.model.Sorter(sProperty, !bDescending)];
    oBinding.sort(aSorters);
    
    // 버튼 텍스트에 정렬 방향 표시
    var sDirection = !bDescending ? " ↑" : " ↓";
    var sOriginalText = oButton.getText().replace(/ [↑↓]$/, "");
    oButton.setText(sOriginalText + sDirection);
    
    // 다른 버튼들 정렬 표시 제거
    this._resetOtherColumnButtons(oButton);
    
    sap.m.MessageToast.show(`${sOriginalText} ${!bDescending ? "오름차순" : "내림차순"} 정렬`);
},

_getSortProperty: function(oButton) {
    var aCustomData = oButton.getCustomData();
    for (var i = 0; i < aCustomData.length; i++) {
        if (aCustomData[i].getKey() === "sortProperty") {
            return aCustomData[i].getValue();
        }
    }
    return null;
},

_resetOtherColumnButtons: function(oCurrentButton) {
    var oTable = this.byId("tbl");
    var aColumns = oTable.getColumns();
    
    aColumns.forEach(function(oColumn) {
        var oButton = oColumn.getHeader();
        if (oButton !== oCurrentButton && oButton.getText) {
            var sText = oButton.getText().replace(/ [↑↓]$/, "");
            oButton.setText(sText);
        }
    });
},
onSelectionChange: function (oEvent) {
    const oTable = oEvent.getSource();
    const aSelectedItems = oTable.getSelectedItems();
    const bHasSelection = aSelectedItems.length > 0;
    
    const oDeleteButton = this.byId("btnDeleteSelected");
    
    if (bHasSelection) {
        // 선택된 항목이 있을 때
        oDeleteButton.setVisible(true);
        oDeleteButton.setEnabled(true);
        
        // 선택된 개수에 따라 버튼 텍스트 동적 변경
        const sText = aSelectedItems.length === 1 ? 
            "선택한 항목 삭제" : 
            `선택한 ${aSelectedItems.length}개 항목 삭제`;
        oDeleteButton.setText(sText);
        
        // 버튼 스타일을 강조색으로 변경 (선택사항)
        oDeleteButton.setType("Emphasized");
    } else {
        // 선택된 항목이 없을 때
        oDeleteButton.setVisible(false);
        oDeleteButton.setEnabled(false);
        oDeleteButton.setType("Transparent"); // 기본 스타일로 복원
    }
},

    });
});
