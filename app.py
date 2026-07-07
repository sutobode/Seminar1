import streamlit as st
import json
from xai.explainer import predict
from xai.counterfactual import generate_counterfactuals
from hcxai.level_0_blackbox import render_level_0
from hcxai.level_1_technical import render_level_1
from hcxai.level_2_basic_hcxai import render_level_2
from hcxai.level_3_full_hcxai import render_level_3
from principles.principles_data import LEVEL_PRINCIPLES, ALL_AREAS

st.set_page_config(page_title="HCXAI Spectrum — Loan Approval", layout="wide")

if 'active_tab' not in st.session_state:
    st.session_state.active_tab = 0

st.markdown("""
<script>
const tabs = document.querySelectorAll('[data-baseweb="tab"]');
tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => {
        window.parent.postMessage({type: 'streamlit:tab_change', index: i}, '*');
    });
});
</script>
""", unsafe_allow_html=True)

st.title("🧠 HCXAI Spectrum — Phê duyệt khoản vay")
st.markdown("Dựa trên paper: *Design Principles for Human-Centred Explainable AI: A Scoping Review* (Hughes et al., 2026)")

with open('data/profiles.json') as f:
    profiles = json.load(f)

left_col, center_col, right_col = st.columns([1.5, 4, 2.5])

with left_col:
    st.subheader("👤 Chọn hồ sơ vay")
    selected_id = None
    for p in profiles:
        if st.button(f"{p['name']}: {p['description']}", key=f"profile_{p['id']}", use_container_width=True):
            selected_id = p['id']

    if 'selected_profile' not in st.session_state:
        if selected_id is not None:
            st.session_state.selected_profile = selected_id
    else:
        if selected_id is not None:
            st.session_state.selected_profile = selected_id

    if 'selected_profile' in st.session_state:
        profile = next(p for p in profiles if p['id'] == st.session_state.selected_profile)
        st.divider()
        st.caption("**Chi tiết hồ sơ:**")
        for k, v in profile['features'].items():
            st.text(f"{k}: {v}")

if 'selected_profile' in st.session_state:
    profile = next(p for p in profiles if p['id'] == st.session_state.selected_profile)
    result = predict(profile['features'])
    cfs = generate_counterfactuals(profile['features'], result)

    with center_col:
        st.subheader("📊 Kết quả thẩm định")

        tabs = st.tabs(["🚫 Black Box", "📊 Technical XAI", "💬 Basic HCXAI", "🧠 Full HCXAI"])

        with tabs[0]:
            st.markdown(render_level_0(result), unsafe_allow_html=True)

        with tabs[1]:
            st.markdown(render_level_1(result, profile['features']), unsafe_allow_html=True)

        with tabs[2]:
            st.markdown(render_level_2(result, profile['features']), unsafe_allow_html=True)

        with tabs[3]:
            st.markdown(render_level_3(result, profile['features'], cfs), unsafe_allow_html=True)

    with right_col:
        st.subheader("📜 Principles đang áp dụng")
        current_tab = st.session_state.get('active_tab', 0)
        level_data = LEVEL_PRINCIPLES.get(current_tab, LEVEL_PRINCIPLES[0])

        st.markdown(f"### {level_data['icon']} Level {current_tab}: {level_data['name']}")
        st.caption(level_data['description'])

        for p in level_data['principles']:
            with st.expander(f"📌 {p['code']} ({p['count']} principles)"):
                st.write(p['summary'])

        if current_tab == 0:
            st.info("Level này không áp dụng principle nào — đây là baseline.")

        st.divider()
        st.subheader("📚 Tổng quan 4 Areas từ paper")

        for area in ALL_AREAS:
            with st.expander(f"{area['name']} ({area['principles']} principles)"):
                st.write(", ".join(area['codes']))
else:
    with center_col:
        st.info("👈 Vui lòng chọn một hồ sơ vay từ cột bên trái để xem kết quả thẩm định.")
