const cds = require('@sap/cds');

module.exports = cds.service.impl(async function() {
    
    // 물품 등록 전 검증
    this.before(['CREATE', 'UPDATE'], 'Request', req => {
        const data = req.data;
        
        // 1. 필수 필드 검증
        if (!data.request_product || data.request_product.trim() === '') {
            req.error(400, 'E1001', 'Request.request_product', '물품명은 필수입니다.');
        }
        
        if (!data.request_quantity || data.request_quantity <= 0) {
            req.error(400, 'E1002', 'Request.request_quantity', '수량은 1 이상이어야 합니다.');
        }
        
        if (!data.requestor || data.requestor.trim() === '') {
            req.error(400, 'E1003', 'Request.requestor', '요청자는 필수입니다.');
        }
        
        // 2. 길이 검증
        if (data.request_product && data.request_product.length > 100) {
            req.error(400, 'E1004', 'Request.request_product', '물품명은 100자를 초과할 수 없습니다.');
        }
        
        if (data.requestor && data.requestor.length > 50) {
            req.error(400, 'E1005', 'Request.requestor', '요청자명은 50자를 초과할 수 없습니다.');
        }
        
        // 3. 날짜 검증
        if (data.request_date) {
            const today = new Date().toISOString().split('T')[0];
            if (data.request_date < today) {
                req.error(400, 'E1006', 'Request.request_date', '요청일자는 오늘 이후여야 합니다.');
            }
        }
        
        // 4. 상태별 정책 검증
        if (data.request_state === 'R' && (!data.request_reject_reason || data.request_reject_reason.trim() === '')) {
            req.error(400, 'E1007', 'Request.request_reject_reason', '반려 시 반려 사유는 필수입니다.');
        }
        
        // 5. 수량 범위 검증
        if (data.request_quantity && (data.request_quantity < 1 || data.request_quantity > 999999)) {
            req.error(400, 'E1008', 'Request.request_quantity', '수량은 1-999,999 범위여야 합니다.');
        }
    });
    
    // 등록 후 처리
    this.after('CREATE', 'Request', async (data, req) => {
        console.log(`새 물품 요청이 등록되었습니다: ${data.request_product}`);
    });
});
