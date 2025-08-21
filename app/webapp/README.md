# 전체 파일 및 경로 설명
```bash
user: webapp $ tree -a
.
|-- Component.js
|-- Invoices.json
|-- README.md
|-- control
|   `-- ProductRating.js
|-- controller
|   |-- App.controller.js
|   |-- Detail.controller.js
|   |-- HelloPanel.controller.js
|   `-- InvoiceList.controller.js
|-- css
|   `-- style.css
|-- i18n
|   `-- i18n.properties
|-- index.html
|-- index.js
|-- manifest.json
|-- model
|   `-- formatter.js
`-- view
    |-- App.view.xml
    |-- Detail.view.xml
    |-- HelloDialog.fragment.xml
    |-- HelloPanel.view.xml
    |-- InvoiceList.view.xml
    `-- Overview.view.xml
```
## index.html
- 브라우저가 처음 로드하는 파일
- UI5 부트스트랩을 수행하고 앱을 시작
    - script로 UI5 로더와 테마, 라이브러리 설정
- 보통 data-sap-ui=xx 파라미터 (테마, 언어, libs 등)를 정의
## manifes.json
```json
{
    // manifest.json 포맷의 버전 (UI5의 manifest 정의 스키마 버전)
    "_version": "1.65.0",

    "sap.app": {
        // 앱의 고유 ID (네임스페이스 역할), 일반적으로 앱 식별자
        "id": "ui5.walkthrough",
        // 다국어 리소스 번들 경로
        "i18n": "i18n/i18n.properties",
        // 앱의 제목 (i18n 키 참조)
        "title": "{{appTitle}}",
        // 앱 설명 (i18n 키 참조)
        "description": "{{appDescription}}",
        // 앱의 타입: 'application' (컴포넌트 기반 앱)
        "type": "application",
        "applicationVersion": {
            // 앱 버전
            "version": "1.0.0"
        },
        // 외부 또는 내부 서비스 정의
        "dataSources": { 
            "invoiceRemote": {
                // Northwind OData V2 서비스 엔드포인트
                "uri": "V2/Northwind/Northwind.svc/",
                "type": "OData",
                "settings": {
                    // OData 서비스 버전
                    "odataVersion": "2.0"
                }
            }
        }
    },

    "sap.ui": {
        // 현재 앱이 사용하는 기술 스택
        "technology": "UI5",
        // 지원 플랫폼 종류 지정
        "deviceTypes": {
            "desktop": true,
            "tablet": true,
            "phone": true
        }
    },

    "sap.ui5": {
        "dependencies": {
            // 실행을 위한 최소 SAPUI5 버전 지정
            "minUI5Version": "1.108.0",
            // 필요한 라이브러리 목록
            "libs": {
                "sap.ui.core": {},
                "sap.m": {}
            }
        },

        "models": { 
            // 앱에서 사용되는 모델 정의
            "": { 
                // 기본 모델 (default model)
                "type": "sap.ui.model.odata.v4.ODataModel",
                "settings": {
                    "synchronizationMode": "None", 
                    // 동기화 모드 (None: 비동기 요청 처리)
                    "operationMode": "Server", 
                    // 서버 단에서 pagination/필터링 처리
                    "serviceUrl": "/odata/v4/request/" 
                    // OData V4 서비스 베이스 URL
                }
            },
            "i18n": { 
                // 리소스 번들 모델 (국제화 파일 연결)
                "type": "sap.ui.model.resource.ResourceModel",
                "settings": {
                    "bundleName": "ui5.walkthrough.i18n.i18n",
                    "supportedLocales": [ "" ],
                    "fallbackLocale": ""
                }
            },
            "invoice": { 
                // 별칭 모델 - 위에서 정의한 invoiceRemote를 참조
                "dataSource": "invoiceRemote"
            }
        },

        "rootView": {
            // 앱이 실행될 때 처음 렌더링되는 루트 뷰
            "viewName": "ui5.walkthrough.view.App",
            "type": "XML",
            "id": "app"
        },

        "resources": {
            "css": [ 
                // 추가하는 CSS 리소스
                { "uri": "css/style.css" }
            ]
        },

        "routing": {
            // 네비게이션 및 라우팅 구성
            "config": {
                "routerClass": "sap.m.routing.Router",
                "type": "View",
                "viewType": "XML",
                "path": "ui5.walkthrough.view", 
                // 모든 뷰가 들어있는 경로
                "controlId": "app",
                "controlAggregation": "pages"
            },
            "routes": [
                {
                    "pattern": "", 
                    // URL에 아무 경로도 없을 때
                    "name": "overview", 
                    "target": "overview"
                },
                {
                    "pattern": "detail/{invoicePath}", 
                    // 매개변수 포함된 상세 페이지 URI
                    "name": "detail",
                    "target": "detail"
                }
            ],
            "targets": {
                "overview": {
                    "id": "overview",
                    "name": "Overview"
                    // routes에서 연결되는 뷰 이름
                },
                "detail": {
                    "id": "detail",
                    "name": "Detail"
                }
            }
        },

        "contentDensities": {
            // UI 밀도 설정 (데스크탑/모바일 대응)
            "compact": true,
            "cozy": true
        }
    }
}
```