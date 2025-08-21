/**
 * 파일에 모든 관련 이름에 고유한 이름을 갖기 위해 사용되는 접두사(실제 테이블 명에 붙음).
 * Namespace를 작성하는 건 선택사항
 */
namespace demo.request;

/**
 * SAP는 사전 정의 유형 세트를 제공
 * 제공하는 유형 중에 사용하고자 하는 aspect를 선언
 * 사용 방법은 aspect는 중괄호 앞에 작성
 * type은 컬럼에 타입을 적는 부분에 작성
 * @sap/cds/common 작성 후, ctrl를 누른 상태에서 클릭을 하면 common.cds 파일을 확인 가능
 */
using {
    // 자동 생성되는 글로벌 고유 ID
    cuid,
    // createdAt, modifiedAt 등 레코드 관리용 컬럼 자동 추가
    managed,
    // 국제화 지원, 통화, 국가코드 등
    Currency,
    Country
} from '@sap/cds/common';

/**
 * 실제 DB에 생성될 Table을 실질적으로 정의하는 부분
 * Entity 옆에 Table의 name이 작성
 * 중괄호 안에 테이블의 컬럼이 이름이랑 Type이 같이 정의
 */
entity Request {
    key request_number          : Integer @title: '요청번호';
        request_product         : String  @title: '요청물품';
        request_quantity        : Integer @title: '요청수량';
        requestor               : String  @title: '요청자';
        request_date            : String  @title: '요청날짜';
        request_state           : String  @title: '요청상태';
        request_reason          : String  @title: '요청사유';
        request_estimated_price : Integer @title: '요청예상가격';
        request_reject_reason   : String  @title: '요청거절사유';
};

entity Request_State {
    key request_state_key : String @title: '요청상태 키워드';
        request_state_kor : String @title: '요청상태 한국어';
}
