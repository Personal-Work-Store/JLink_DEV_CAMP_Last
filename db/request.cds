/**
 * 파일에 모든 관련 이름에 고유한 이름을 갖기 위해 사용되는 접두사(실제 테이블 명에 붙음).
 * Namespace를 작성하는 건 선택사항
 */
namespace demo.request;

/**
 * 실제 DB에 생성될 Table을 실질적으로 정의하는 부분
 * Entity 옆에 Table의 name이 작성
 * 중괄호 안에 테이블의 컬럼이 이름이랑 Type이 같이 정의
 */
entity Request {
    key request_number          : Integer @title: '요청번호'            @mandatory;
        request_product         : String(100)  @title: '요청물품'       @mandatory;
        request_quantity        : Integer @title: '요청수량'            @mandatory  @assert.range: [1, 100];
        requestor               : String(50)  @title: '요청자'          @mandatory;
        request_date            : String  @title: '요청날짜'            @mandatory;
        request_state           : String(1)  @title: '요청상태'         @mandatory @assert.range enum { A; B; R };
        request_reason          : String(250)  @title: '요청사유';
        request_estimated_price : Decimal(15, 2) @title: '요청예상가격';
        request_reject_reason   : String(250)  @title: '요청거절사유';
};

entity Request_State {
    key request_state_key : String(1) @title: '요청상태 키워드';
        request_state_kor : String(20) @title: '요청상태 한국어';
}
